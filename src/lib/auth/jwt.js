import { SignJWT } from "jose/jwt/sign";
import { jwtVerify } from "jose/jwt/verify";
import { AUTH_ROLES, AUTH_TOKEN } from "./constants";

function getSecretKey() {
  const secret = process.env.JWT_SECRET || process.env.ADMIN_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET must be set to a strong value (32+ characters).");
  }

  return new TextEncoder().encode(secret);
}

async function signToken(payload, subject, ttl) {
  return new SignJWT({ ...payload, type: "access" })
    .setProtectedHeader({ alg: AUTH_TOKEN.algorithm, typ: "JWT" })
    .setSubject(String(subject))
    .setIssuer(AUTH_TOKEN.issuer)
    .setAudience(AUTH_TOKEN.audience)
    .setIssuedAt()
    .setExpirationTime(ttl)
    .sign(getSecretKey());
}

export function signUserToken(user) {
  return signToken(
    {
      role: AUTH_ROLES.USER,
      name: user?.name || "",
      email: user?.email || ""
    },
    user?.id,
    AUTH_TOKEN.userTtl
  );
}

export function signAdminToken(username) {
  return signToken(
    {
      role: AUTH_ROLES.ADMIN,
      username: username || "admin"
    },
    "admin",
    AUTH_TOKEN.adminTtl
  );
}

export async function verifyAuthToken(token, expectedRole) {
  if (!token || typeof token !== "string") return null;

  try {
    const { payload } = await jwtVerify(token, getSecretKey(), {
      algorithms: [AUTH_TOKEN.algorithm],
      issuer: AUTH_TOKEN.issuer,
      audience: AUTH_TOKEN.audience
    });

    if (payload.type !== "access") return null;
    if (expectedRole && payload.role !== expectedRole) return null;

    return payload;
  } catch {
    return null;
  }
}
