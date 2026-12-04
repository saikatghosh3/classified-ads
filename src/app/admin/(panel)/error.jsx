"use client";

import Link from "next/link";

export default function AdminPanelError({ error, reset }) {
  const isDev = process.env.NODE_ENV === "development";

  return (
    <div className="a-card p-6 max-w-[760px]">
      <h1 className="text-[24px] font-bold m-0 mb-2 text-[var(--text-page)]">
        Something went wrong
      </h1>
      <p className="text-[13px] text-[var(--text-page-muted)] mt-0 mb-4">
        This admin page could not be loaded. You can retry without leaving the panel.
      </p>
      {isDev && error?.message ? (
        <pre className="mb-4 whitespace-pre-wrap rounded-md border border-[var(--border-error)] bg-[var(--bg-error)] p-3 text-[12px] text-[var(--text-error)]">
          {error.message}
          {error.digest ? `\nDigest: ${error.digest}` : ""}
        </pre>
      ) : null}
      <div className="flex gap-2">
        <button type="button" onClick={() => reset()} className="a-btn a-btn-primary">
          Retry
        </button>
        <Link href="/admin" className="a-btn a-btn-ghost">
          Dashboard
        </Link>
      </div>
    </div>
  );
}
