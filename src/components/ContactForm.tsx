"use client";
import { useCallback, useState } from "react";
import { Send } from "lucide-react";
export default function ContactForm() {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">(
    "idle",
  );
  const [error, setError] = useState("");
  const submit = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      setState("sending");
      setError("");
      const form = new FormData(event.currentTarget);
      try {
        const response = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: form.get("name"),
            email: form.get("email"),
            message: form.get("message"),
            website: form.get("website"),
          }),
        });
        const result = await response.json();
        if (!response.ok)
          throw new Error(result.error || "Message could not be sent.");
        setState("sent");
      } catch (reason) {
        setError(
          reason instanceof Error
            ? reason.message
            : "Network error. Please try again.",
        );
        setState("error");
      }
    },
    [],
  );
  if (state === "sent")
    return (
      <p className="form-confirmation" role="status">
        Transmission received. Thank you for reaching out.
      </p>
    );
  return (
    <form className="contact-form" onSubmit={submit}>
      <div className="honeypot" aria-hidden="true">
        <label htmlFor="website">Leave this field empty</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <label>
        Name
        <input
          name="name"
          required
          minLength={2}
          maxLength={80}
          autoComplete="name"
        />
      </label>
      <label>
        Email
        <input
          name="email"
          type="email"
          required
          maxLength={120}
          autoComplete="email"
        />
      </label>
      <label>
        Message
        <textarea
          name="message"
          required
          minLength={10}
          maxLength={2000}
          rows={4}
        />
      </label>
      {state === "error" && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <button
        className="text-action"
        type="submit"
        disabled={state === "sending"}
      >
        {state === "sending" ? "Sending…" : "Send transmission"}
        <Send size={15} aria-hidden="true" />
      </button>
    </form>
  );
}
