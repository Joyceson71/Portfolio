import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { PROFILE } from "@/lib/constants";

// ── Constants & Limits ──────────────────────────────────────────
const MAX_BODY_BYTES = 16 * 1024; // 16 KB
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_REQUESTS_PER_WINDOW = 3;
const MAX_RATE_LIMIT_ENTRIES = 1000;

// Note: In serverless environments (e.g., Vercel), module-level in-memory maps
// are per-instance and ephemeral across cold starts. For strict distributed rate
// limiting, back this with Redis/Upstash or platform WAF rules.
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function pruneRateLimitMap(now: number) {
  if (rateLimitMap.size < MAX_RATE_LIMIT_ENTRIES) return;
  for (const [key, record] of rateLimitMap.entries()) {
    if (now > record.resetAt) {
      rateLimitMap.delete(key);
    }
  }
  if (rateLimitMap.size >= MAX_RATE_LIMIT_ENTRIES) {
    rateLimitMap.clear();
  }
}

function checkRateLimit(clientId: string): boolean {
  const now = Date.now();
  pruneRateLimitMap(now);
  const record = rateLimitMap.get(clientId);
  if (!record || now > record.resetAt) {
    rateLimitMap.set(clientId, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (record.count >= MAX_REQUESTS_PER_WINDOW) return false;
  record.count++;
  return true;
}

function getClientIdentifier(request: NextRequest): string {
  // Prefer platform-set headers over generic forwarded headers
  const platformIp =
    request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("cf-connecting-ip")?.trim() ||
    request.headers.get("x-real-ip")?.trim() ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return platformIp || "unknown";
}

function hasHeaderInjection(value: string): boolean {
  return /[\r\n\0]/.test(value);
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isValidEmail(email: string): boolean {
  if (email.length > 120 || hasHeaderInjection(email)) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export async function POST(request: NextRequest) {
  try {
    // ── Request Size Guard ──────────────────────────────────────
    const contentLength = request.headers.get("content-length");
    if (contentLength && Number(contentLength) > MAX_BODY_BYTES) {
      return NextResponse.json(
        { error: "Request payload too large." },
        { status: 413 }
      );
    }

    const rawBody = await request.text();
    if (Buffer.byteLength(rawBody, "utf8") > MAX_BODY_BYTES) {
      return NextResponse.json(
        { error: "Request payload too large." },
        { status: 413 }
      );
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(rawBody);
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON payload." },
        { status: 400 }
      );
    }

    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json(
        { error: "Invalid request body." },
        { status: 400 }
      );
    }

    const body = parsed as Record<string, unknown>;

    // ── Honeypot (spam bots fill hidden fields) ─────────────────
    if (
      (typeof body.website === "string" && body.website.trim().length > 0) ||
      (typeof body.phone_number === "string" && body.phone_number.trim().length > 0)
    ) {
      return NextResponse.json({ success: true });
    }

    // ── Strict Type & Length Validation ─────────────────────────
    if (
      typeof body.name !== "string" ||
      typeof body.email !== "string" ||
      typeof body.message !== "string"
    ) {
      return NextResponse.json(
        { error: "All fields must be valid text." },
        { status: 400 }
      );
    }

    const rawName = body.name.trim();
    const rawEmail = body.email.trim();
    const rawMessage = body.message.trim();

    if (hasHeaderInjection(rawName) || hasHeaderInjection(rawEmail)) {
      return NextResponse.json(
        { error: "Invalid characters in name or email." },
        { status: 400 }
      );
    }

    const name = rawName.slice(0, 80);
    const email = rawEmail.slice(0, 120);
    const message = rawMessage.replace(/\0/g, "").slice(0, 2000);

    if (name.length < 2) {
      return NextResponse.json(
        { error: "Name must be at least 2 characters." },
        { status: 400 }
      );
    }
    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: "A valid email address is required." },
        { status: 400 }
      );
    }
    if (message.length < 10) {
      return NextResponse.json(
        { error: "Message must be at least 10 characters." },
        { status: 400 }
      );
    }

    // ── Rate Limiting ───────────────────────────────────────────
    const clientId = getClientIdentifier(request);
    if (!checkRateLimit(clientId)) {
      return NextResponse.json(
        { error: "Too many requests. Please try again in 15 minutes." },
        { status: 429 }
      );
    }

    // ── SMTP Configuration Check ────────────────────────────────
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;
    const smtpHost = process.env.SMTP_HOST || "smtp.gmail.com";
    const smtpPort = Number.parseInt(process.env.SMTP_PORT || "587", 10);
    const recipient = process.env.CONTACT_RECIPIENT_EMAIL || PROFILE.email;
    const fromAddress = process.env.SMTP_FROM || smtpUser;

    if (!smtpUser || !smtpPass || !Number.isFinite(smtpPort)) {
      return NextResponse.json(
        {
          error:
            "Contact form delivery is currently unavailable. Please reach out via direct email.",
        },
        { status: 503 }
      );
    }

    const isImplicitTls = smtpPort === 465;

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: isImplicitTls,
      requireTLS: !isImplicitTls,
      auth: { user: smtpUser, pass: smtpPass },
      tls: {
        minVersion: "TLSv1.2",
      },
    });

    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeMessage = escapeHtml(message);

    await transporter.sendMail({
      from: `"Portfolio Contact" <${fromAddress}>`,
      to: recipient,
      replyTo: email,
      subject: `Portfolio Inquiry from ${name}`,
      text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
      html: `<div style="font-family:monospace;background:#080810;color:#e8e8ec;padding:24px;border:1px solid #CC0000">
        <h2 style="color:#CC0000;margin-top:0">New Portfolio Inquiry</h2>
        <p><strong style="color:#0047FF">From:</strong> ${safeName} &lt;${safeEmail}&gt;</p>
        <hr style="border-color:#CC000030" />
        <p style="white-space:pre-wrap">${safeMessage}</p>
      </div>`,
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to send message right now. Please try again later." },
      { status: 500 }
    );
  }
}
