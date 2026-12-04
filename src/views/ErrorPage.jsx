"use client";

import Link from "next/link";

export default function ErrorPage({ error, reset }) {
  const isDev = process.env.NODE_ENV === "development";

  return (
    <main className="w-[915px] mx-auto pt-[30px] pb-10 max-[900px]:w-[calc(100%_-_20px)] max-[900px]:max-w-[760px] max-[900px]:overflow-x-hidden">
      <h1 className="text-[var(--color-heading)] text-[24px] m-0 mb-2">
        Something went wrong
      </h1>
      <p className="m-0 mb-4 text-[14px] text-[var(--text-page-muted)]">
        We could not load this page right now. Please try again.
      </p>
      {isDev && (error?.message || error?.digest) ? (
        <pre className="mb-4 whitespace-pre-wrap border border-[var(--color-error-pre-border)] bg-[var(--bg-error-pre)] p-3 text-[var(--text-error-pre)] text-[12px] rounded-sm">
          {error?.message || "Unknown route error"}
          {error?.digest ? `\nDigest: ${error.digest}` : ""}
        </pre>
      ) : null}
      <div className="flex gap-2">
        {typeof reset === "function" ? (
          <button
            type="button"
            onClick={() => reset()}
            className="text-[14px] font-normal h-[34px] px-[20px] cursor-pointer border-none rounded-sm bg-[var(--color-orange)] text-white hover:bg-[var(--color-orange-hover)]"
          >
            Try again
          </button>
        ) : null}
        <Link
          href="/"
          className="inline-flex items-center text-[14px] h-[34px] px-[20px] no-underline rounded-sm border border-[var(--border-primary)] text-[var(--text-page)] hover:bg-[var(--bg-page-hover)]"
        >
          Go home
        </Link>
      </div>
    </main>
  );
}
