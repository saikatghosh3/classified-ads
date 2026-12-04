"use client";

import Link from "next/link";

export default function AdminError({ error, reset }) {
  const isDev = process.env.NODE_ENV === "development";

  return (
    <div className="max-w-[760px] mx-auto p-6">
      <div className="a-card p-6">
        <h1 className="text-[24px] font-bold m-0 mb-2 text-[var(--text-page)]">
          Admin error
        </h1>
        <p className="text-[13px] text-[var(--text-page-muted)] mt-0 mb-4">
          Something went wrong while loading this admin page.
        </p>
        {isDev && error?.message ? (
          <pre className="mb-4 whitespace-pre-wrap rounded-md border border-[var(--border-error)] bg-[var(--bg-error)] p-3 text-[12px] text-[var(--text-error)]">
            {error.message}
            {error.digest ? `\nDigest: ${error.digest}` : ""}
          </pre>
        ) : null}
        <div className="flex gap-2">
          <button type="button" onClick={() => reset()} className="a-btn a-btn-primary">
            Try again
          </button>
          <Link href="/admin" className="a-btn a-btn-ghost">
            Admin dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
