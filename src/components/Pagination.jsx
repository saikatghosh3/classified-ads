"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

export default function Pagination({ currentPage = 1, totalPages = 1, totalListings = 0 }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const baseParams = new URLSearchParams(searchParams.toString());

  if (totalPages <= 1) return null;

  function getPageUrl(page) {
    const params = new URLSearchParams(baseParams);
    params.set("page", page);
    return `${pathname}?${params.toString()}`;
  }

  const maxVisible = 7;
  let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
  let endPage = Math.min(totalPages, startPage + maxVisible - 1);

  if (endPage - startPage < maxVisible - 1) {
    startPage = Math.max(1, endPage - maxVisible + 1);
  }

  const pages = [];
  for (let i = startPage; i <= endPage; i++) {
    pages.push(i);
  }

  const edgeLink = "no-underline max-[900px]:p-[8px_16px] max-[900px]:text-[14px] max-[900px]:bg-[var(--color-accent)] max-[900px]:text-[var(--text-header)] max-[900px]:rounded-[4px] max-[900px]:hover:bg-[var(--color-accent-light)] max-[900px]:hover:text-[var(--text-header)]";

  return (
    <nav
      className="flex gap-[18px] items-center pt-[17px] pr-0 pb-[10px] pl-[7px] text-[16px] max-[900px]:justify-between max-[900px]:gap-3 max-[900px]:pt-[17px] max-[900px]:pr-[14px] max-[900px]:pb-0 max-[900px]:pl-[14px]"
      aria-label="Pages"
    >
      {currentPage > 1 ? (
        <Link className={edgeLink} href={getPageUrl(currentPage - 1)}>
          <span className="max-[900px]:hidden">&lt;</span>
          <span className="hidden max-[900px]:inline">&lt; Prev</span>
        </Link>
      ) : (
        <span className={`${edgeLink} pointer-events-none cursor-default text-[var(--text-page-faint)] max-[900px]:!text-[var(--text-header)]`}>
          <span className="max-[900px]:hidden">&lt;</span>
          <span className="hidden max-[900px]:inline">&lt; Prev</span>
        </span>
      )}
      <span className="max-[900px]:hidden">
        {pages.map((page) => (
          <Link
            key={page}
            href={getPageUrl(page)}
            className={`no-underline ${page === currentPage ? "bg-[var(--bg-page-hover)] p-[5px_11px] text-[var(--color-accent)]" : ""}`}
          >
            {page}
          </Link>
        ))}
        {endPage < totalPages ? <span>...</span> : null}
      </span>
      {currentPage < totalPages ? (
        <Link className={edgeLink} href={getPageUrl(currentPage + 1)}>
          <span className="max-[900px]:hidden">&gt;</span>
          <span className="hidden max-[900px]:inline">Next &gt;</span>
        </Link>
      ) : (
        <span className={`${edgeLink} pointer-events-none cursor-default text-[var(--text-page-faint)] max-[900px]:!text-[var(--text-header)]`}>
          <span className="max-[900px]:hidden">&gt;</span>
          <span className="hidden max-[900px]:inline">Next &gt;</span>
        </span>
      )}
    </nav>
  );
}
