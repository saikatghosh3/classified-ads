"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { clearAuthError, loginUser } from "../store/authSlice.js";

const FACEBOOK_ERROR_MESSAGES = {
  not_configured:
    "Facebook sign-in is not configured yet. Please use email and password or contact support.",
  cancelled: "Facebook sign-in was cancelled.",
  invalid_state: "Your Facebook sign-in session expired. Please try again.",
  missing_code: "Facebook did not return a sign-in code. Please try again.",
  token_failed: "We could not complete Facebook sign-in. Please try again.",
  profile_failed: "We could not read your Facebook profile. Please try again.",
  email_required:
    "Facebook did not share a verified email address. Please create an account with email instead.",
  account_conflict:
    "This Facebook account is already linked to another account. Please contact support.",
  pending:
    "Your Facebook account has been created and is awaiting admin approval. Please try again once it has been approved.",
  rejected:
    "Your account registration was rejected. Please contact support if you believe this is a mistake.",
  blocked:
    "Your account has been blocked. Please contact support if you believe this is a mistake.",
  inactive: "Your account is not active. Please contact support.",
  rate_limited: "Too many sign-in attempts. Please try again later.",
  server_error: "Something went wrong during Facebook sign-in. Please try again."
};

export default function LoginPage() {
  const dispatch = useDispatch();
  const router = useRouter();
  const { user, status, error } = useSelector((state) => state.auth);
  const loading = status === "loading";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [facebookError, setFacebookError] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("facebookError");
    if (!code) return;

    setFacebookError(
      FACEBOOK_ERROR_MESSAGES[code] || FACEBOOK_ERROR_MESSAGES.server_error
    );

    params.delete("facebookError");
    const query = params.toString();
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${query ? `?${query}` : ""}`
    );
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    dispatch(clearAuthError());

    try {
      await dispatch(loginUser({ email, password })).unwrap();
      router.push("/");
      router.refresh();
    } catch {
      // Error message is surfaced through the Redux store.
    }
  };

  return (
    <main className="w-[1140px] mx-auto grid grid-cols-[1fr_462px] gap-x-[60px] pt-8 pb-10 [font-family:Verdana,Geneva,sans-serif] max-[900px]:w-[calc(100%_-_20px)] max-[900px]:max-w-[760px] max-[900px]:overflow-x-hidden max-[900px]:grid-cols-1">
      <section>
        <h1 className="text-[20px] font-normal m-0 mb-[13px] text-[var(--color-heading-dark)] dark:text-white">New user?</h1>
        <p className="mb-2 text-lg md:text-base">You can post ads, browse ads, and respond to ads without any set up.</p>
        <Link href="/choose-city" className="inline-flex items-center justify-center text-[14px] font-normal h-[34px] px-[24px] no-underline mb-6 rounded-sm bg-[var(--color-orange)] text-[var(--text-header)] hover:bg-[var(--color-orange-hover)]">
          Post an ad
        </Link>
        <p className="mb-2 text-[12px] text-[var(--text-page)]">
          Want to save your ads and manage them later? Create a free account.
        </p>
        <Link href="/register" className="inline-flex items-center justify-center text-[14px] font-normal h-[34px] px-[24px] no-underline rounded-sm border border-[var(--border-primary)] text-[var(--text-page)] hover:bg-[var(--bg-page-hover)]">
          Create an account
        </Link>
      </section>

      <section>
        <h1 className="text-[20px] font-normal m-0 mb-[13px] text-[var(--color-heading-dark)] dark:text-white">Returning user?</h1>

        {facebookError && (
          <div
            role="alert"
            className="mb-[16px] px-3 py-2 rounded-sm border border-[var(--border-error)] bg-[var(--bg-error)] text-[12px] text-[var(--text-error)]"
          >
            {facebookError}
          </div>
        )}

        {user ? (
          <div className="mb-[24px] p-4 border border-[var(--border-primary)] bg-[var(--bg-page-subtle)]">
            <p className="m-0 mb-2 text-[13px] text-[var(--text-page)]">
              You are already signed in as <strong>{user.name}</strong> ({user.email}).
            </p>
            <Link href="/choose-city" className="text-[13px] text-[var(--color-link)]">
              Post an ad now
            </Link>
          </div>
        ) : (
          <form className="mb-[24px]" onSubmit={handleSubmit} noValidate>
            {error && (
              <div className="mb-[16px] px-3 py-2 rounded-sm border border-[var(--border-error)] bg-[var(--bg-error)] text-[12px] text-[var(--text-error)]">
                {error}
              </div>
            )}

            <div className="mb-[16px]">
              <label htmlFor="login-email" className="block text-[12px] mb-[6px] text-[var(--text-page-muted)]">Email</label>
              <input
                id="login-email"
                type="email"
                name="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-[320px] max-w-full h-[34px] px-[10px] outline-none border border-[var(--border-primary)] bg-[var(--bg-input)] text-[var(--text-input)]"
              />
            </div>

            <div className="mb-[16px] relative">
              <label htmlFor="login-password" className="block text-[12px] mb-[6px] text-[var(--text-page-muted)]">Password</label>
              <div className="flex items-center gap-[10px] max-[900px]:flex-col max-[900px]:items-stretch">
                <input
                  id="login-password"
                  type="password"
                  name="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="w-[320px] max-w-full h-[34px] px-[10px] outline-none border border-[var(--border-primary)] bg-[var(--bg-input)] text-[var(--text-input)]"
                />
                <Link href="/register" className="text-[11px] no-underline text-[var(--color-link)] max-[900px]:mt-[2px]">
                  Don&apos;t have an account?
                </Link>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="text-[14px] font-normal h-[34px] w-[124px] cursor-pointer border-none rounded-sm bg-[var(--color-orange)] text-[var(--text-header)] hover:bg-[var(--color-orange-hover)] disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? "Logging in..." : "Log in"}
            </button>
          </form>
        )}

        <div className="text-[13px] mb-[24px] text-[var(--text-page)]">
          — OR —
        </div>

        <a
          href="/api/auth/facebook"
          className="font-bold h-[38px] w-[210px] flex items-center justify-center gap-[10px] mb-[16px] no-underline rounded-sm bg-[#39579b] text-white hover:bg-[#2d4373]"
        >
          <span className="w-[18px] h-[18px] flex items-center justify-center font-bold text-[14px] bg-white text-[#39579b]">f</span>
          Log in with Facebook
        </a>

        <p className="text-[12px] m-0 text-[var(--text-page)]">
          We will never post anything without permission.
        </p>
      </section>

      <div className="pt-[15px] mt-[20px] col-span-full border-t border-[var(--border-primary)]">
        <p className="text-[11px] m-0 text-[var(--text-footer)]">© 2026 ClassifiedAds.com, Inc. All rights reserved.</p>
      </div>
    </main>
  );
}
