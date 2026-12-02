import bcrypt from "bcryptjs";
import { verifyLegacyPassword } from "./legacy-password";
import { safeEqual } from "./safe-equal";

const BCRYPT_ROUNDS = 12;

export async function hashPassword(password) {
  return bcrypt.hash(String(password), BCRYPT_ROUNDS);
}

export async function verifyPassword(password, storedHash) {
  const hash = String(storedHash || "");

  if (!hash) return false;

  if (hash.startsWith("$2a$") || hash.startsWith("$2b$") || hash.startsWith("$2y$")) {
    return bcrypt.compare(String(password), hash);
  }

  if (hash.startsWith("scrypt$")) {
    return verifyLegacyPassword(password, hash);
  }

  return false;
}

export async function verifyAdminPassword(password) {
  const hash = String(process.env.ADMIN_PASSWORD_HASH || "").trim();

  if (hash) {
    return verifyPassword(password, hash);
  }

  const fallback = String(process.env.ADMIN_PASSWORD || "admin123");
  return safeEqual(password, fallback);
}
