import { NextResponse } from "next/server";
import {
  CAPTCHA_COOKIE,
  CAPTCHA_TTL_SECONDS,
  generateCaptchaCode,
  renderCaptchaSvg,
  signCaptcha
} from "@/lib/captcha";

export const dynamic = "force-dynamic";

export async function GET() {
  const code = generateCaptchaCode(5);

  const response = new NextResponse(renderCaptchaSvg(code), {
    status: 200,
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
      Pragma: "no-cache",
      Expires: "0"
    }
  });

  response.cookies.set(CAPTCHA_COOKIE, signCaptcha(code), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: CAPTCHA_TTL_SECONDS,
    secure: process.env.NODE_ENV === "production"
  });

  return response;
}
