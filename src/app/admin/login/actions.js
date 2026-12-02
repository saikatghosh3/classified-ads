"use server";

import { redirect } from "next/navigation";
import {
  RATE_LIMIT_POLICIES,
  buildRateLimitKey,
  clearAdminSession,
  consumeRateLimitPair,
  getClientIp,
  resetRateLimit,
  safeEqual,
  setAdminSession,
  verifyAdminPassword
} from "@/lib/auth";

function retryAfterSeconds(resetAt) {
  return Math.max(1, Math.ceil((resetAt - Date.now()) / 1000));
}

export async function loginAction(formData) {
  const username = String(formData.get("username") || "").trim();
  const password = String(formData.get("password") || "");

  const ip = await getClientIp();
  const rateKey = buildRateLimitKey("admin-login", ip, username);
  const ipRateKey = buildRateLimitKey("admin-login-ip", ip, "all");
  const rate = await consumeRateLimitPair(
    rateKey,
    RATE_LIMIT_POLICIES.adminLogin,
    ipRateKey,
    RATE_LIMIT_POLICIES.adminLoginIp
  );

  if (!rate.allowed) {
    redirect(
      `/admin/login?error=rate&retry=${retryAfterSeconds(rate.blocked.resetAt)}`
    );
  }

  const expectedUser = process.env.ADMIN_USERNAME || "admin";
  const userOk = safeEqual(username, expectedUser);
  const passOk = await verifyAdminPassword(password);

  if (!userOk || !passOk) {
    redirect("/admin/login?error=1");
  }

  await resetRateLimit(rateKey);
  await setAdminSession(username);
  redirect("/admin");
}

export async function logoutAction() {
  await clearAdminSession();
  redirect("/admin/login");
}
