export const rooms = [
  { name: "The Concourse", project: 0, x: 0, z: 11 },
  { name: "Operating System Chamber", project: 1, x: -11, z: 2 },
  { name: "Intelligence Chamber", project: 2, x: 11, z: 2 },
  { name: "Archive Chamber", project: 3, x: -11, z: -10 },
  { name: "Signal Chamber", project: 4, x: 11, z: -10 },
  { name: "Analysis Chamber", project: 5, x: -11, z: -22 },
  { name: "Exhibition Room", project: 6, x: 11, z: -22 },
  { name: "Projection Booth", project: 0, x: 0, z: -35 },
] as const;

export const intensities = [
  "Calm",
  "Atmospheric",
  "Unsettling",
  "Crimson Void",
] as const;
export type Quality = "ULTRA" | "HIGH" | "MEDIUM" | "LOW";
export const presets = {
  ULTRA: { dpr: 1.7, pixels: 4_000_000, mirror: 512, dust: 340, interval: 0.1 },
  HIGH: {
    dpr: 1.35,
    pixels: 2_100_000,
    mirror: 384,
    dust: 230,
    interval: 0.16,
  },
  MEDIUM: { dpr: 1, pixels: 1_140_000, mirror: 256, dust: 120, interval: 0.25 },
  LOW: { dpr: 0.95, pixels: 540_000, mirror: 128, dust: 48, interval: 0.45 },
};
export function passable(x: number, z: number, shifted: boolean) {
  if (x < -3.18 && [11, -5, -17].some((b) => Math.abs(z - b) < 1.64))
    return false;
  const room = rooms[Math.max(0, roomAt(x, z))];
  if (
    room.project === 3 &&
    Math.abs(x - room.x) < 3.18 &&
    [-3.5, 2.8].some((b) => Math.abs(z - room.z - b) < 0.68)
  )
    return false;
  if (
    Math.abs(x) > (room.project === 1 ? 16.25 : 14.2) &&
    Math.abs(z - room.z) < 3
  )
    return false;
  if (Math.abs(x) < 4.25 && z < 16 && z > -28) return true;
  if (shifted && Math.abs(x) < 1.65 && z <= -27 && z > -37) return true;
  return rooms.slice(1, 7).some((r) => {
    if (Math.sign(x) !== Math.sign(r.x)) return false;
    const dx = Math.abs(x),
      dz = Math.abs(z - r.z);
    return (
      (dx < 6 && dz < 1.48) ||
      (dx >= 5.25 && dx < (r.project === 1 ? 18 : 15.7) && dz < 4.9)
    );
  });
}
export function roomAt(x: number, z: number) {
  if (z < -28) return 7;
  if (Math.abs(x) < 5.25) return 0;
  return rooms.findIndex((r) => r.x * x > 0 && Math.abs(z - r.z) < 5.4);
}
