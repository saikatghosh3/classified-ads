import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { RATE_LIMIT_POLICIES } from "./constants";

export { RATE_LIMIT_POLICIES };

export async function getClientIp() {
  const headerStore = await headers();
  const forwarded = headerStore.get("x-forwarded-for");

  if (forwarded) return forwarded.split(",")[0].trim();

  return headerStore.get("x-real-ip") || "local";
}

export function buildRateLimitKey(scope, ip, identifier) {
  return `${scope}:${ip}:${String(identifier || "").trim().toLowerCase()}`;
}

export async function consumeRateLimit(key, policy) {
  const now = Date.now();
  const bucketStart = new Date(
    Math.floor(now / policy.windowMs) * policy.windowMs
  );

  await prisma.$executeRawUnsafe(
    "INSERT INTO `authratelimit` (`key`, `count`, `windowStart`, `updatedAt`) " +
      "VALUES (?, 1, ?, NOW(3)) " +
      "ON DUPLICATE KEY UPDATE " +
      "`count` = IF(`windowStart` < VALUES(`windowStart`), 1, `count` + 1), " +
      "`windowStart` = IF(`windowStart` < VALUES(`windowStart`), VALUES(`windowStart`), `windowStart`), " +
      "`updatedAt` = NOW(3)",
    key,
    bucketStart
  );

  const rows = await prisma.$queryRawUnsafe(
    "SELECT `count` AS `count`, `windowStart` AS `windowStart` " +
      "FROM `authratelimit` WHERE `key` = ? LIMIT 1",
    key
  );

  const record = rows?.[0];
  const count = Number(record?.count || 0);
  const windowStart = record?.windowStart
    ? new Date(record.windowStart).getTime()
    : bucketStart.getTime();

  return {
    allowed: count <= policy.limit,
    limit: policy.limit,
    remaining: Math.max(0, policy.limit - count),
    resetAt: windowStart + policy.windowMs
  };
}

export async function consumeRateLimitPair(
  identityKey,
  identityPolicy,
  ipKey,
  ipPolicy
) {
  const [identity, ip] = await Promise.all([
    consumeRateLimit(identityKey, identityPolicy),
    consumeRateLimit(ipKey, ipPolicy)
  ]);

  const blocked = !identity.allowed ? identity : !ip.allowed ? ip : null;

  return {
    allowed: !blocked,
    blocked,
    identity,
    ip
  };
}

export async function resetRateLimit(key) {
  await prisma.authRateLimit.deleteMany({ where: { key } });
}

export function rateLimitMessage(result) {
  const seconds = Math.max(1, Math.ceil((result.resetAt - Date.now()) / 1000));
  const minutes = Math.ceil(seconds / 60);

  return `Too many attempts. Please try again in ${minutes} minute${
    minutes === 1 ? "" : "s"
  }.`;
}
