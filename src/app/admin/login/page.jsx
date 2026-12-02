import Link from "next/link";
import { loginAction } from "./actions.js";
import AdminThemeToggle from "@/components/admin/AdminThemeToggle.jsx";

export const metadata = {
  title: "Admin Login"
};

export default async function AdminLoginPage({ searchParams }) {
  const params = (await searchParams) || {};
  const hasError = Boolean(params.error);
  const retrySeconds = Number(params.retry) || 0;
  const errorMessage =
    params.error === "rate"
      ? `Too many attempts. Please try again in ${Math.max(
          1,
          Math.ceil(retrySeconds / 60)
        )} minute${Math.ceil(retrySeconds / 60) === 1 ? "" : "s"}.`
      : "Invalid username or password.";

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-[var(--bg-page)] px-4">
      <div className="absolute top-4 right-4">
        <AdminThemeToggle className="h-10 w-10 rounded-xl border border-[var(--border-medium)] text-[var(--text-page)] hover:bg-[var(--bg-page-hover)]" />
      </div>

      <div className="w-full max-w-[380px]">
        <div className="flex flex-col items-center mb-5">
          <span className="h-12 w-12 rounded-2xl bg-[var(--color-orange)] text-white text-[20px] font-bold inline-flex items-center justify-center shadow-md">
            C
          </span>
          <h1 className="text-[22px] font-bold mt-3 mb-0 text-[var(--text-page)]">Admin sign in</h1>
          <p className="text-[13px] mt-1 mb-0 text-[var(--text-page-muted)]">
            Manage listings, categories and locations
          </p>
        </div>

        <form
          action={loginAction}
          className="a-card p-6 shadow-lg"
        >
          {hasError && (
            <div className="mb-4 px-3 py-2 rounded-lg border border-[rgba(198,40,40,0.35)] bg-[rgba(198,40,40,0.1)] text-[13px] text-[#c62828]">
              {errorMessage}
            </div>
          )}

          <label className="a-label">Username</label>
          <input
            name="username"
            autoComplete="username"
            className="a-input mb-4"
            placeholder="admin"
          />

          <label className="a-label">Password</label>
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            className="a-input mb-5"
            placeholder="••••••••"
          />

          <button type="submit" className="a-btn a-btn-primary w-full">
            Sign in
          </button>
        </form>

        <div className="text-center mt-4">
          <Link
            href="/"
            className="text-[12px] text-[var(--text-page-muted)] no-underline hover:underline"
          >
            ← Back to public site
          </Link>
        </div>
      </div>
    </div>
  );
}
