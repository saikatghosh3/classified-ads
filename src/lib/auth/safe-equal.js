import { timingSafeEqual } from "crypto";

export function safeEqual(a = "", b = "") {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));

  if (bufA.length !== bufB.length) return false;

  return timingSafeEqual(bufA, bufB);
}
