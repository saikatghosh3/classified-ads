"use client";

import { useState } from "react";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { clearAuthError, registerUser } from "../store/authSlice.js";

const inputClass =
  "w-full h-[34px] px-[10px] outline-none border border-[var(--border-primary)] bg-[var(--bg-input)] text-[var(--text-input)]";

export default function RegisterPage() {
  const dispatch = useDispatch();
  const { status, error } = useSelector((state) => state.auth);
  const loading = status === "loading";
  const [success, setSuccess] = useState(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  const update = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    dispatch(clearAuthError());

    try {
      const result = await dispatch(registerUser(form)).unwrap();
      setSuccess(
        result?.message ||
          "Your account has been created. An administrator will review and approve it before you can sign in."
      );
    } catch {
      // Error message is surfaced through the Redux store.
    }
  };

  return (
    <main className="w-[1140px] mx-auto grid grid-cols-[1fr_462px] gap-x-[60px] pt-8 pb-10 [font-family:Verdana,Geneva,sans-serif] max-[900px]:w-[calc(100%_-_20px)] max-[900px]:max-w-[760px] max-[900px]:overflow-x-hidden max-[900px]:grid-cols-1">
      <section>
        <h1 className="text-[20px] font-normal m-0 mb-[13px] text-[var(--color-heading-dark)] dark:text-white">Why create an account?</h1>
        <ul className="m-0 mb-6 pl-5 text-[13px] leading-7 text-[var(--text-page)]">
          <li>Keep track of every ad you post.</li>
          <li>Update or remove your ads at any time.</li>
          <li>Faster checkout when posting a new ad.</li>
        </ul>
        <p className="text-[13px] text-[var(--text-page)]">
          Already have an account?{" "}
          <Link href="/login" className="text-[var(--color-link)]">Log in</Link>
        </p>
      </section>

      <section>
        <h1 className="text-[20px] font-normal m-0 mb-[13px] text-[var(--color-heading-dark)] dark:text-white">Create your account</h1>

        {success ? (
          <div className="mb-[24px]">
            <div className="mb-[16px] px-3 py-2 rounded-sm border border-[var(--border-success)] bg-[var(--bg-success)] text-[12px] text-[var(--text-success)]">
              {success}
            </div>
            <p className="text-[12px] m-0 mb-[16px] text-[var(--text-page)]">
              You will be able to sign in once an administrator approves your account.
            </p>
            <Link
              href="/login"
              className="inline-flex items-center justify-center text-[14px] h-[34px] px-[24px] no-underline rounded-sm bg-[var(--color-orange)] text-[var(--text-header)] hover:bg-[var(--color-orange-hover)]"
            >
              Go to sign in
            </Link>
          </div>
        ) : (
        <form className="mb-[24px]" onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="mb-[16px] px-3 py-2 rounded-sm border border-[var(--border-error)] bg-[var(--bg-error)] text-[12px] text-[var(--text-error)]">
              {error}
            </div>
          )}

          <div className="mb-[14px]">
            <label htmlFor="register-name" className="block text-[12px] mb-[6px] text-[var(--text-page-muted)]">Full name</label>
            <input
              id="register-name"
              type="text"
              name="name"
              autoComplete="name"
              value={form.name}
              onChange={update("name")}
              className={inputClass}
            />
          </div>

          <div className="mb-[14px]">
            <label htmlFor="register-email" className="block text-[12px] mb-[6px] text-[var(--text-page-muted)]">Email</label>
            <input
              id="register-email"
              type="email"
              name="email"
              autoComplete="email"
              value={form.email}
              onChange={update("email")}
              className={inputClass}
            />
          </div>

          <div className="mb-[14px]">
            <label htmlFor="register-password" className="block text-[12px] mb-[6px] text-[var(--text-page-muted)]">Password</label>
            <input
              id="register-password"
              type="password"
              name="password"
              autoComplete="new-password"
              value={form.password}
              onChange={update("password")}
              className={inputClass}
            />
            <span className="block mt-[4px] text-[11px] text-[var(--text-page-dim)]">
              At least 8 characters.
            </span>
          </div>

          <div className="mb-[18px]">
            <label htmlFor="register-confirm" className="block text-[12px] mb-[6px] text-[var(--text-page-muted)]">Confirm password</label>
            <input
              id="register-confirm"
              type="password"
              name="confirmPassword"
              autoComplete="new-password"
              value={form.confirmPassword}
              onChange={update("confirmPassword")}
              className={inputClass}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="text-[14px] font-normal h-[34px] px-[24px] cursor-pointer border-none rounded-sm bg-[var(--color-orange)] text-[var(--text-header)] hover:bg-[var(--color-orange-hover)] disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>
        )}

        <p className="text-[12px] m-0 text-[var(--text-page)]">
          By creating an account you agree to our{" "}
          <Link href="/terms" className="text-[var(--color-link)]">Terms of Use</Link>{" "}
          and{" "}
          <Link href="/privacy" className="text-[var(--color-link)]">Privacy Policy</Link>.
        </p>
      </section>

      <div className="pt-[15px] mt-[20px] col-span-full border-t border-[var(--border-primary)]">
        <p className="text-[11px] m-0 text-[var(--text-footer)]">© 2026 ClassifiedAds.com, Inc. All rights reserved.</p>
      </div>
    </main>
  );
}
