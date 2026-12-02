import Link from "next/link";
import { prisma } from "@/lib/prisma";
import ConfirmButton from "@/components/admin/ConfirmButton.jsx";
import AdminPagination from "@/components/admin/AdminPagination.jsx";
import AdminSelect from "@/components/admin/AdminSelect.jsx";
import { PAGE_SIZE_OPTIONS } from "@/components/admin/selectOptions.js";
import {
  approveListingAction,
  rejectListingAction,
  deleteListingAction
} from "../../actions.js";
import { FiTrash2 } from "react-icons/fi";

export const dynamic = "force-dynamic";

const PAGE_SIZES = [20, 50, 100];
const STATUSES = ["APPROVED", "PENDING", "REJECTED"];

const flashMessage = {
  created: "Listing created.",
  updated: "Listing updated.",
  deleted: "Listing deleted.",
  approved: "Listing approved and is now live on the public site.",
  rejected: "Listing rejected and hidden from the public site.",
  priority: "Order updated."
};

function buildQuery({ status, q, per, page }) {
  const params = new URLSearchParams();
  if (status) params.set("status", status);
  if (q) params.set("q", q);
  if (per && per !== 20) params.set("per", String(per));
  if (page && page > 1) params.set("page", String(page));
  const str = params.toString();
  return str ? `?${str}` : "";
}

function tabHref({ q, per, status }) {
  const params = new URLSearchParams();
  if (status) params.set("status", status);
  if (q) params.set("q", q);
  if (per && per !== 20) params.set("per", String(per));
  const str = params.toString();
  return str ? `/admin/listings?${str}` : "/admin/listings";
}

export default async function AdminListingsPage({ searchParams }) {
  const params = (await searchParams) || {};

  const status = STATUSES.includes(params.status) ? params.status : "";
  const q = (params.q || "").trim();
  const perRaw = parseInt(params.per, 10);
  const pageSize = PAGE_SIZES.includes(perRaw) ? perRaw : 20;
  const page = Math.max(1, parseInt(params.page, 10) || 1);

  const searchWhere = q
    ? {
        OR: [
          { title: { contains: q } },
          { id: { contains: q } },
          { city: { contains: q } },
          { zip: { contains: q } },
          { contactName: { contains: q } },
          { email: { contains: q } },
          { phone: { contains: q } },
          { categorySlug: { contains: q } }
        ]
      }
    : {};

  const groups = await prisma.listing.groupBy({
    by: ["status"],
    where: searchWhere,
    _count: { _all: true }
  });
  const counts = { PENDING: 0, APPROVED: 0, REJECTED: 0 };
  for (const group of groups) {
    if (group.status in counts) counts[group.status] = group._count._all;
  }
  const totalAll = counts.PENDING + counts.APPROVED + counts.REJECTED;

  const where = status ? { ...searchWhere, status } : searchWhere;
  const total = status ? counts[status] : totalAll;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, totalPages);

  const listings = await prisma.listing.findMany({
    where,
    orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
    skip: (currentPage - 1) * pageSize,
    take: pageSize
  });

  const flash = flashMessage[params.ok];
  const returnTo = `/admin/listings${buildQuery({
    status,
    q,
    per: pageSize,
    page: currentPage
  })}`;

  const tabs = [
    { value: "", label: "All", count: totalAll },
    { value: "PENDING", label: "Pending", count: counts.PENDING },
    { value: "APPROVED", label: "Approved", count: counts.APPROVED },
    { value: "REJECTED", label: "Rejected", count: counts.REJECTED }
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h1 className="text-[24px] font-bold text-[var(--text-page)] m-0">Listings</h1>
          <p className="text-[13px] text-[var(--text-page-muted)] mt-1 mb-0">
            {totalAll} total - approve submissions to publish them on the public site.
          </p>
        </div>
        <Link href="/admin/listings/new" className="a-btn a-btn-primary">
          + Add listing
        </Link>
      </div>

      {flash && (
        <div className="mb-4 px-4 py-2.5 rounded-lg border border-[rgba(26,127,55,0.35)] bg-[rgba(26,127,55,0.1)] text-[13px] text-[#1a7f37]">
          {flash}
        </div>
      )}

      {status === "PENDING" && !flash && (
        <div className="mb-4 px-4 py-2.5 rounded-lg border border-[var(--color-orange)] bg-[rgba(255,121,0,0.08)] text-[12px] text-[var(--text-page-muted)]">
          These ads were submitted by visitors. Approve one to make it live; reject or delete to
          remove it.
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="inline-flex flex-wrap gap-1 p-1 rounded-lg border border-[var(--border-light)] bg-[var(--bg-page-subtle)]">
          {tabs.map((tab) => {
            const active = status === tab.value;
            return (
              <Link
                key={tab.value || "all"}
                href={tabHref({ q, per: pageSize, status: tab.value })}
                className={`px-3 h-8 rounded-md text-[12px] no-underline inline-flex items-center gap-1.5 transition-colors ${
                  active
                    ? "bg-[var(--color-orange)] text-white font-semibold"
                    : "text-[var(--text-page)] hover:bg-[var(--bg-page-hover)]"
                }`}
              >
                {tab.label}
                <span
                  className={`text-[11px] px-1.5 rounded-full ${
                    active
                      ? "bg-white/25"
                      : "bg-[var(--bg-page-tertiary)] text-[var(--text-page-muted)]"
                  }`}
                >
                  {tab.count}
                </span>
              </Link>
            );
          })}
        </div>

        <form method="get" className="flex flex-wrap items-center gap-2">
          {status && <input type="hidden" name="status" value={status} />}
          <input
            name="q"
            defaultValue={q}
            placeholder="Search title, id, city"
            className="a-input !w-[220px]"
          />
          <AdminSelect
            name="per"
            options={PAGE_SIZE_OPTIONS}
            defaultValue={String(pageSize)}
            className="!w-[110px]"
            ariaLabel="Listings per page"
          />
          <button type="submit" className="a-btn a-btn-ghost">
            Filter
          </button>
          {(q || status || pageSize !== 20) && (
            <Link href="/admin/listings" className="a-btn a-btn-ghost">
              Reset
            </Link>
          )}
        </form>
      </div>

      <div className="a-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-[13px]">
            <thead>
              <tr className="bg-[var(--bg-page-tertiary)] text-left text-[var(--text-page-muted)]">
                <th className="px-4 py-2.5 font-semibold">Listing</th>
                <th className="px-3 py-2.5 font-semibold">Category</th>
                <th className="px-3 py-2.5 font-semibold">City</th>
                <th className="px-3 py-2.5 font-semibold">Status</th>
                <th className="px-4 py-2.5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {listings.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-[var(--text-page-muted)]">
                    No listings match your filters.
                  </td>
                </tr>
              )}
              {listings.map((listing) => (
                <tr
                  key={listing.id}
                  className="border-t border-[var(--border-light)] align-middle hover:bg-[var(--bg-page-hover)] transition-colors"
                >
                  <td className="px-4 py-2.5">
                    <div className="font-semibold text-[var(--text-page)] max-w-[320px] truncate">
                      {listing.title}
                    </div>
                    <div className="text-[11px] text-[var(--text-page-faint)]">
                      #{listing.id}
                      {listing.price ? ` - ${listing.price}` : ""}
                    </div>
                    {(listing.contactName || listing.email) && (
                      <div className="text-[11px] text-[var(--text-page-muted)] truncate max-w-[320px]">
                        {listing.contactName || "Unknown"}
                        {listing.email ? ` - ${listing.email}` : ""}
                      </div>
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-[var(--text-page)]">
                    <div className="capitalize">{listing.categorySlug.replace(/-/g, " ")}</div>
                    <div className="text-[11px] text-[var(--text-page-faint)]">{listing.sub}</div>
                  </td>
                  <td className="px-3 py-2.5 text-[var(--text-page)] whitespace-nowrap">
                    {listing.city || "-"}
                  </td>
                  <td className="px-3 py-2.5">
                    <span className={`a-badge a-badge-${listing.status.toLowerCase()}`}>
                      {listing.status}
                    </span>
                  </td>
                  <td className="px-4 py-2.5">
                    <div className="flex flex-wrap gap-1.5 justify-end">
                      {listing.status !== "APPROVED" && (
                        <form action={approveListingAction}>
                          <input type="hidden" name="id" value={listing.id} />
                          <input type="hidden" name="returnTo" value={returnTo} />
                          <button type="submit" className="a-btn a-btn-sm a-btn-success">
                            Approve
                          </button>
                        </form>
                      )}
                      {listing.status !== "REJECTED" && (
                        <form action={rejectListingAction}>
                          <input type="hidden" name="id" value={listing.id} />
                          <input type="hidden" name="returnTo" value={returnTo} />
                          <button type="submit" className="a-btn a-btn-sm a-btn-warning">
                            Reject
                          </button>
                        </form>
                      )}
                      <Link
                        href={`/admin/listings/${listing.id}`}
                        className="a-btn a-btn-sm a-btn-ghost"
                      >
                        Edit
                      </Link>
                      <form action={deleteListingAction}>
                        <input type="hidden" name="id" value={listing.id} />
                        <input type="hidden" name="returnTo" value={returnTo} />
                        <ConfirmButton
                          message={`Delete "${listing.title}"? This cannot be undone.`}
                          className="a-btn a-btn-sm a-btn-danger-ghost"
                        >
                          <FiTrash2 size={14} />
                        </ConfirmButton>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AdminPagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={total}
        pageSize={pageSize}
        hrefForPage={(target) =>
          `/admin/listings${buildQuery({ status, q, per: pageSize, page: target })}`
        }
      />
    </div>
  );
}
