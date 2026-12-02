import Link from "next/link";

export default function AdminPagination({
  currentPage = 1,
  totalPages = 1,
  totalItems = 0,
  pageSize = 20,
  hrefForPage
}) {
  const from = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const to = Math.min(currentPage * pageSize, totalItems);

  const summary = (
    <div className="text-[12px] text-[var(--text-page-muted)]">
      {totalItems === 0
        ? "No results"
        : `Showing ${from}–${to} of ${totalItems}`}
    </div>
  );

  if (totalPages <= 1) {
    return <div className="mt-5">{summary}</div>;
  }

  const pages = new Set([1, totalPages, currentPage, currentPage - 1, currentPage + 1]);
  if (currentPage <= 3) [2, 3, 4].forEach((p) => pages.add(p));
  if (currentPage >= totalPages - 2) {
    [totalPages - 1, totalPages - 2, totalPages - 3].forEach((p) => pages.add(p));
  }

  const sorted = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);
  const items = [];
  let prev = 0;
  for (const p of sorted) {
    if (p - prev > 1) items.push("gap");
    items.push(p);
    prev = p;
  }

  const numberBase =
    "inline-flex items-center justify-center h-8 min-w-8 px-2 rounded-md border text-[12px] no-underline";

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-5">
      {summary}
      <nav className="flex items-center gap-1" aria-label="Pagination">
        {currentPage > 1 ? (
          <Link
            href={hrefForPage(currentPage - 1)}
            className={`${numberBase} border-[var(--border-medium)] text-[var(--text-page)] hover:bg-[var(--bg-page-hover)]`}
          >
            Prev
          </Link>
        ) : (
          <span
            className={`${numberBase} border-[var(--border-light)] text-[var(--text-page-faint)] cursor-not-allowed`}
          >
            Prev
          </span>
        )}

        {items.map((item, index) =>
          item === "gap" ? (
            <span key={`gap-${index}`} className="px-1 text-[var(--text-page-faint)]">
              …
            </span>
          ) : item === currentPage ? (
            <span
              key={item}
              className={`${numberBase} border-[var(--color-orange)] bg-[var(--color-orange)] text-white font-bold`}
            >
              {item}
            </span>
          ) : (
            <Link
              key={item}
              href={hrefForPage(item)}
              className={`${numberBase} border-[var(--border-medium)] text-[var(--text-page)] hover:bg-[var(--bg-page-hover)]`}
            >
              {item}
            </Link>
          )
        )}

        {currentPage < totalPages ? (
          <Link
            href={hrefForPage(currentPage + 1)}
            className={`${numberBase} border-[var(--border-medium)] text-[var(--text-page)] hover:bg-[var(--bg-page-hover)]`}
          >
            Next
          </Link>
        ) : (
          <span
            className={`${numberBase} border-[var(--border-light)] text-[var(--text-page-faint)] cursor-not-allowed`}
          >
            Next
          </span>
        )}
      </nav>
    </div>
  );
}
