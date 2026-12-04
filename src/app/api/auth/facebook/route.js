import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import {
  FACEBOOK_STATE_COOKIE,
  buildFacebookAuthUrl,
  getFacebookConfig,
  getRequestOrigin
} from "@/lib/auth/facebook";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function loginError(request, code) {
  return NextResponse.redirect(
    new URL(`/login?facebookError=${encodeURIComponent(code)}`, request.url)
  );
}

export async function GET(request) {
  const config = getFacebookConfig(getRequestOrigin(request));

  if (!config) {
    return loginError(request, "not_configured");
  }

  const state = randomBytes(32).toString("hex");
  const response = NextResponse.redirect(buildFacebookAuthUrl(config, state));

  response.headers.set("Cache-Control", "no-store");
  response.cookies.set(FACEBOOK_STATE_COOKIE, state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: config.stateTtlSeconds
  });

  return response;
}
