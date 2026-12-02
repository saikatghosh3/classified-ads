"use server";

import { prisma } from "@/lib/prisma";
import {
  RATE_LIMIT_POLICIES,
  buildRateLimitKey,
  clearUserSession,
  consumeRateLimitPair,
  getClientIp,
  hashPassword,
  rateLimitMessage,
  resetRateLimit,
  setUserSession,
  verifyPassword
} from "@/lib/auth";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeEmail(value) {
  return String(value || "").trim().toLowerCase();
}

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email
  };
}

export async function registerUserAction(input) {
  const name = String(input?.name || "").trim();
  const email = normalizeEmail(input?.email);
  const password = String(input?.password || "");
  const confirmPassword = String(input?.confirmPassword || "");

  if (name.length < 2) {
    return { ok: false, error: "Please enter your full name." };
  }
  if (!EMAIL_RE.test(email)) {
    return { ok: false, error: "Please enter a valid email address." };
  }
  if (password.length < 8) {
    return { ok: false, error: "Password must be at least 8 characters long." };
  }
  if (password !== confirmPassword) {
    return { ok: false, error: "Passwords do not match." };
  }

  const ip = await getClientIp();
  const rateKey = buildRateLimitKey("register", ip, email);
  const ipRateKey = buildRateLimitKey("register-ip", ip, "all");
  const rate = await consumeRateLimitPair(
    rateKey,
    RATE_LIMIT_POLICIES.register,
    ipRateKey,
    RATE_LIMIT_POLICIES.registerIp
  );

  if (!rate.allowed) {
    return { ok: false, error: rateLimitMessage(rate.blocked) };
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { ok: false, error: "An account with this email already exists." };
  }

  try {
    const passwordHash = await hashPassword(password);
    const user = await prisma.user.create({
      data: { name, email, passwordHash }
    });

    await resetRateLimit(rateKey);
    await setUserSession(user);

    return { ok: true, user: publicUser(user) };
  } catch (error) {
    if (error?.code === "P2002") {
      return { ok: false, error: "An account with this email already exists." };
    }
    return { ok: false, error: "Registration failed. Please try again." };
  }
}

export async function loginUserAction(input) {
  const email = normalizeEmail(input?.email);
  const password = String(input?.password || "");

  if (!EMAIL_RE.test(email) || !password) {
    return { ok: false, error: "Invalid email or password." };
  }

  const ip = await getClientIp();
  const rateKey = buildRateLimitKey("login", ip, email);
  const ipRateKey = buildRateLimitKey("login-ip", ip, "all");
  const rate = await consumeRateLimitPair(
    rateKey,
    RATE_LIMIT_POLICIES.login,
    ipRateKey,
    RATE_LIMIT_POLICIES.loginIp
  );

  if (!rate.allowed) {
    return { ok: false, error: rateLimitMessage(rate.blocked) };
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return { ok: false, error: "Invalid email or password." };
  }

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    return { ok: false, error: "Invalid email or password." };
  }

  await resetRateLimit(rateKey);
  await setUserSession(user);

  return { ok: true, user: publicUser(user) };
}

export async function logoutUserAction() {
  await clearUserSession();
  return { ok: true };
}
