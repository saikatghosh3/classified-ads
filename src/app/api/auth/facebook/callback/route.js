import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  FACEBOOK_STATE_COOKIE,
  FacebookAuthError,
  exchangeFacebookCode,
  fetchFacebookProfile,
  getFacebookConfig,
  getRequestOrigin
} from "@/lib/auth/facebook";
import {
  RATE_LIMIT_POLICIES,
  buildRateLimitKey,
  consumeRateLimit,
  getClientIp,
  safeEqual,
  setUserSessionCookie
} from "@/lib/auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const STATUS_ERROR_CODES = {
  PENDING: "pending",
  REJECTED: "rejected",
  BLOCKED: "blocked"
};

function redirect(request, path) {
  const response = NextResponse.redirect(new URL(path, request.url));
  response.headers.set("Cache-Control", "no-store");
  response.cookies.delete(FACEBOOK_STATE_COOKIE);
  return response;
}

function errorRedirect(request, code) {
  return redirect(request, `/login?facebookError=${encodeURIComponent(code)}`);
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);

    if (searchParams.get("error")) {
      return errorRedirect(request, "cancelled");
    }

    const state = String(searchParams.get("state") || "");
    const expectedState = String(
      request.cookies.get(FACEBOOK_STATE_COOKIE)?.value || ""
    );

    if (!state || !expectedState || !safeEqual(state, expectedState)) {
      return errorRedirect(request, "invalid_state");
    }

    const code = String(searchParams.get("code") || "");
    if (!code) {
      return errorRedirect(request, "missing_code");
    }

    const config = getFacebookConfig(getRequestOrigin(request));
    if (!config) {
      return errorRedirect(request, "not_configured");
    }

    const ip = await getClientIp();
    const rate = await consumeRateLimit(
      buildRateLimitKey("facebook-login-ip", ip, "all"),
      RATE_LIMIT_POLICIES.loginIp
    );
    if (!rate.allowed) {
      return errorRedirect(request, "rate_limited");
    }

    const accessToken = await exchangeFacebookCode(config, code);
    const profile = await fetchFacebookProfile(config, accessToken);

    if (!profile.id) {
      return errorRedirect(request, "profile_failed");
    }

    let user = await prisma.user.findUnique({
      where: { facebookId: profile.id }
    });

    if (!user) {
      if (!profile.email) {
        return errorRedirect(request, "email_required");
      }

      const existingByEmail = await prisma.user.findUnique({
        where: { email: profile.email }
      });

      if (existingByEmail) {
        if (
          existingByEmail.facebookId &&
          existingByEmail.facebookId !== profile.id
        ) {
          return errorRedirect(request, "account_conflict");
        }

        user = await prisma.user.update({
          where: { id: existingByEmail.id },
          data: { facebookId: profile.id }
        });
      } else {
        user = await prisma.user.create({
          data: {
            name: profile.name || profile.email.split("@")[0],
            email: profile.email,
            facebookId: profile.id,
            status: "PENDING"
          }
        });
      }
    }

    if (user.status !== "APPROVED") {
      return errorRedirect(
        request,
        STATUS_ERROR_CODES[user.status] || "inactive"
      );
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() }
    });

    return setUserSessionCookie(redirect(request, "/"), updated);
  } catch (error) {
    if (error instanceof FacebookAuthError) {
      return errorRedirect(request, error.code);
    }

    console.error(
      "Facebook sign-in failed:",
      error instanceof Error ? error.message : "unknown error"
    );
    return errorRedirect(request, "server_error");
  }
}
