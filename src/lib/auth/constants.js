export const AUTH_ROLES = Object.freeze({
  USER: "USER",
  ADMIN: "ADMIN"
});

export const AUTH_COOKIES = Object.freeze({
  USER: "user_session",
  ADMIN: "admin_session"
});

export const AUTH_TOKEN = Object.freeze({
  issuer: "classifiedads",
  audience: "classifiedads-web",
  algorithm: "HS256",
  userTtl: "7d",
  adminTtl: "7d"
});

export const AUTH_TTL_SECONDS = 7 * 24 * 60 * 60;

export const RATE_LIMIT_POLICIES = Object.freeze({
  login: { limit: 5, windowMs: 15 * 60 * 1000 },
  loginIp: { limit: 20, windowMs: 15 * 60 * 1000 },
  register: { limit: 3, windowMs: 60 * 60 * 1000 },
  registerIp: { limit: 10, windowMs: 60 * 60 * 1000 },
  adminLogin: { limit: 5, windowMs: 15 * 60 * 1000 },
  adminLoginIp: { limit: 10, windowMs: 15 * 60 * 1000 }
});
