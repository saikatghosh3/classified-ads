import Link from "next/link";

export default function NotFound() {
  return (
    <main className="w-[915px] mx-auto pt-[40px] pb-10 max-[900px]:w-[calc(100%_-_20px)] max-[900px]:max-w-[760px]">
      <p className="m-0 text-[13px] font-bold text-[var(--text-page-faint)]">404</p>
      <h1 className="m-0 mt-1 text-[28px] text-[var(--color-heading)]">Page not found</h1>
      <p className="mt-2 mb-5 text-[14px] text-[var(--text-page-muted)]">
        The page you requested does not exist or may have been moved.
      </p>
      <div className="flex gap-2">
        <Link
          href="/"
          className="inline-flex items-center text-[14px] h-[34px] px-[20px] no-underline rounded-sm bg-[var(--color-orange)] text-white hover:bg-[var(--color-orange-hover)]"
        >
          Go home
        </Link>
        <Link
          href="/search"
          className="inline-flex items-center text-[14px] h-[34px] px-[20px] no-underline rounded-sm border border-[var(--border-primary)] text-[var(--text-page)] hover:bg-[var(--bg-page-hover)]"
        >
          Search ads
        </Link>
      </div>
    </main>
  );
}
