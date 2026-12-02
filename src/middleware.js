import { NextResponse } from "next/server";
import { AUTH_COOKIES, AUTH_ROLES } from "@/lib/auth/constants";
import { verifyAuthToken } from "@/lib/auth/jwt";

export async function middleware(request) {
  const { pathname } = request.nextUrl;

  if (pathname === "/admin/login") {
    return NextResponse.next();
  }

  const token = request.cookies.get(AUTH_COOKIES.ADMIN)?.value;
  const session = await verifyAuthToken(token, AUTH_ROLES.ADMIN);

  if (!session) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/admin/login";
    loginUrl.search = "";
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*"]
};
