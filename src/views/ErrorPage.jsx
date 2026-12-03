"use client";

import Link from "next/link";

export default function ErrorPage({ error }) {
  return (
    <main className="w-[915px] mx-auto pt-[30px] max-[900px]:w-[calc(100%_-_20px)] max-[900px]:max-w-[760px] max-[900px]:overflow-x-hidden">
      <h1 className="text-[var(--color-heading)] text-[24px]">ClassifiedAds.com</h1>
      <p>Something blocked this page from loading.</p>
      <pre className="whitespace-pre-wrap border border-[var(--color-error-pre-border)] bg-[var(--bg-error-pre)] p-3 text-[var(--text-error-pre)]">{error?.message ?? "Unknown route error"}</pre>
      <Link href="/">Go back to all categories</Link>
    </main>
  );
}
