import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { AUTH_COOKIES, AUTH_ROLES, AUTH_TTL_SECONDS } from "./constants";
import { signAdminToken, signUserToken, verifyAuthToken } from "./jwt";

function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: AUTH_TTL_SECONDS
  };
}

function toSessionUserId(subject) {
  const numeric = Number(subject);
  return Number.isFinite(numeric) ? numeric : subject;
}

export async function setUserSession(user) {
  const store = await cookies();
  store.set(AUTH_COOKIES.USER, await signUserToken(user), cookieOptions());
}

export async function setUserSessionCookie(response, user) {
  response.cookies.set(
    AUTH_COOKIES.USER,
    await signUserToken(user),
    cookieOptions()
  );
  return response;
}

export async function getUserSession() {
  const store = await cookies();
  const payload = await verifyAuthToken(
    store.get(AUTH_COOKIES.USER)?.value,
    AUTH_ROLES.USER
  );

  if (!payload) return null;

  const id = toSessionUserId(payload.sub);
  if (typeof id !== "number") return null;

  const user = await prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true, email: true, status: true }
  });

  if (!user || user.status !== "APPROVED") return null;

  return {
    id: user.id,
    name: user.name || "",
    email: user.email || ""
  };
}

export async function clearUserSession() {
  const store = await cookies();
  store.delete(AUTH_COOKIES.USER);
}

export async function setAdminSession(username) {
  const store = await cookies();
  store.set(AUTH_COOKIES.ADMIN, await signAdminToken(username), cookieOptions());
}

export async function getAdminSession() {
  const store = await cookies();
  const payload = await verifyAuthToken(
    store.get(AUTH_COOKIES.ADMIN)?.value,
    AUTH_ROLES.ADMIN
  );

  if (!payload) return null;

  return {
    u: payload.username || "admin",
    role: AUTH_ROLES.ADMIN
  };
}

export async function clearAdminSession() {
  const store = await cookies();
  store.delete(AUTH_COOKIES.ADMIN);
}
