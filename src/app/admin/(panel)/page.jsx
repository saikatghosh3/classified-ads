import Link from "next/link";
import {
  FiClock,
  FiCheckCircle,
  FiXCircle,
  FiList,
  FiFolder,
  FiMapPin,
  FiTrash2,
  FiExternalLink
} from "react-icons/fi";
import { prisma } from "@/lib/prisma";
import ConfirmButton from "@/components/admin/ConfirmButton.jsx";
import {
  approveListingAction,
  rejectListingAction,
  deleteListingAction
} from "../actions.js";

export const dynamic = "force-dynamic";

function StatCard({ icon: Icon, label, value, href, color, bg }) {
  return (
    <Link
      href={href}
      className="a-card p-4 block no-underline hover:border-[var(--color-orange)] transition-colors"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[12px] text-[var(--text-page-muted)]">{label}</div>
          <div className="text-[26px] font-bold leading-tight mt-1" style={{ color }}>
            {value}
          </div>
        </div>
        <span
          className="h-9 w-9 shrink-0 rounded-lg inline-flex items-center justify-center"
          style={{ background: bg, color }}
        >
          <Icon size={17} />
        </span>
      </div>
    </Link>
  );
}

export default async function AdminDashboard() {
  const [statusGroups, categoryCount, locationCount, recentPending, recentApproved] =
    await Promise.all([
      prisma.listing.groupBy({ by: ["status"], _count: { _all: true } }),
      prisma.category.count(),
      prisma.location.count(),
      prisma.listing.findMany({
        where: { status: "PENDING" },
        orderBy: { createdAt: "desc" },
        take: 6
      }),
      prisma.listing.findMany({
        where: { status: "APPROVED" },
        orderBy: { createdAt: "desc" },
        take: 5,
        select: { id: true, title: true, city: true, categorySlug: true }
      })
    ]);

  const counts = { PENDING: 0, APPROVED: 0, REJECTED: 0 };
  for (const group of statusGroups) {
    if (group.status in counts) counts[group.status] = group._count._all;
  }
  const total = counts.PENDING + counts.APPROVED + counts.REJECTED;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-[24px] font-bold text-[var(--text-page)] m-0">Dashboard</h1>
          <p className="text-[13px] text-[var(--text-page-muted)] mt-1 mb-0">
            Review new submissions and manage your marketplace.
          </p>
        </div>
        <Link href="/admin/listings/new" className="a-btn a-btn-primary">
          + Add listing
        </Link>
      </div>

      {counts.PENDING > 0 ? (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--color-orange)] bg-[rgba(255,121,0,0.08)] px-4 py-3">
          <div className="flex items-start gap-3">
            <span className="h-9 w-9 shrink-0 rounded-lg bg-[var(--color-orange)] text-white inline-flex items-center justify-center">
              <FiClock size={17} />
            </span>
            <div>
              <div className="text-[14px] font-bold text-[var(--text-page)]">
                {counts.PENDING} ad{counts.PENDING === 1 ? "" : "s"} waiting for approval
              </div>
              <div className="text-[12px] text-[var(--text-page-muted)]">
                New ads submitted from the public “Post an ad” form appear here. Approve one to
                publish it live in its category and location.
              </div>
            </div>
          </div>
          <Link href="/admin/listings?status=PENDING" className="a-btn a-btn-primary a-btn-sm">
            Review pending
          </Link>
        </div>
      ) : (
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-[var(--border-light)] bg-[var(--bg-page-subtle)] px-4 py-3">
          <span className="h-9 w-9 shrink-0 rounded-lg bg-[rgba(26,127,55,0.14)] text-[#1a7f37] inline-flex items-center justify-center">
            <FiCheckCircle size={17} />
          </span>
          <div>
            <div className="text-[14px] font-bold text-[var(--text-page)]">All caught up</div>
            <div className="text-[12px] text-[var(--text-page-muted)]">
              No ads are waiting for approval right now.
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-8">
        <StatCard
          icon={FiClock}
          label="Pending approval"
          value={counts.PENDING}
          href="/admin/listings?status=PENDING"
          color="var(--color-orange)"
          bg="rgba(255,121,0,0.14)"
        />
        <StatCard
          icon={FiCheckCircle}
          label="Approved (live)"
          value={counts.APPROVED}
          href="/admin/listings?status=APPROVED"
          color="#1a7f37"
          bg="rgba(26,127,55,0.14)"
        />
        <StatCard
          icon={FiXCircle}
          label="Rejected"
          value={counts.REJECTED}
          href="/admin/listings?status=REJECTED"
          color="#c62828"
          bg="rgba(198,40,40,0.14)"
        />
        <StatCard
          icon={FiList}
          label="Total listings"
          value={total}
          href="/admin/listings"
          color="var(--text-page)"
          bg="rgba(41,63,131,0.12)"
        />
        <StatCard
          icon={FiFolder}
          label="Categories"
          value={categoryCount}
          href="/admin/categories"
          color="var(--text-page)"
          bg="rgba(41,63,131,0.12)"
        />
        <StatCard
          icon={FiMapPin}
          label="Locations"
          value={locationCount}
          href="/admin/locations"
          color="var(--text-page)"
          bg="rgba(41,63,131,0.12)"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <section className="xl:col-span-2 a-card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-light)]">
            <h2 className="text-[16px] font-bold m-0 text-[var(--text-page)] flex items-center gap-2">
              <FiClock size={16} className="text-[var(--color-orange)]" />
              Awaiting approval
            </h2>
            <Link
              href="/admin/listings?status=PENDING"
              className="text-[13px] text-[var(--color-link)] no-underline hover:underline"
            >
              View all
            </Link>
          </div>

          {recentPending.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <p className="text-[13px] text-[var(--text-page-muted)] m-0">
                Nothing to review. New submissions will show up here.
              </p>
            </div>
          ) : (
            <ul className="list-none m-0 p-0 divide-y divide-[var(--border-light)]">
              {recentPending.map((listing) => (
                <li key={listing.id} className="px-5 py-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="text-[14px] font-semibold text-[var(--text-page)] truncate">
                        {listing.title}
                      </div>
                      <div className="text-[12px] text-[var(--text-page-muted)] mt-0.5">
                        {listing.categorySlug} / {listing.sub}
                        {listing.city ? ` · ${listing.city}` : ""}
                        {listing.price ? ` · ${listing.price}` : ""}
                      </div>
                      {listing.summary && (
                        <div className="text-[12px] text-[var(--text-page-dim)] mt-1 line-clamp-1">
                          {listing.summary}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <form action={approveListingAction}>
                        <input type="hidden" name="id" value={listing.id} />
                        <input type="hidden" name="returnTo" value="/admin" />
                        <button type="submit" className="a-btn a-btn-sm a-btn-success">
                          Approve
                        </button>
                      </form>
                      <form action={rejectListingAction}>
                        <input type="hidden" name="id" value={listing.id} />
                        <input type="hidden" name="returnTo" value="/admin" />
                        <button type="submit" className="a-btn a-btn-sm a-btn-warning">
                          Reject
                        </button>
                      </form>
                      <Link
                        href={`/admin/listings/${listing.id}`}
                        className="a-btn a-btn-sm a-btn-ghost"
                      >
                        Open
                      </Link>
                      <form action={deleteListingAction}>
                        <input type="hidden" name="id" value={listing.id} />
                        <input type="hidden" name="returnTo" value="/admin" />
                        <ConfirmButton
                          message={`Delete "${listing.title}"? This cannot be undone.`}
                          className="a-btn a-btn-sm a-btn-danger-ghost"
                        >
                          <FiTrash2 size={14} />
                        </ConfirmButton>
                      </form>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="a-card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-light)]">
            <h2 className="text-[16px] font-bold m-0 text-[var(--text-page)] flex items-center gap-2">
              <FiCheckCircle size={16} className="text-[#1a7f37]" />
              Recently live
            </h2>
          </div>
          {recentApproved.length === 0 ? (
            <p className="px-5 py-8 text-[13px] text-[var(--text-page-muted)] m-0">
              Approved ads will appear here and on the public site.
            </p>
          ) : (
            <ul className="list-none m-0 p-0 divide-y divide-[var(--border-light)]">
              {recentApproved.map((listing) => (
                <li key={listing.id} className="px-5 py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold text-[var(--text-page)] truncate">
                      {listing.title}
                    </div>
                    <div className="text-[11px] text-[var(--text-page-muted)]">
                      {listing.categorySlug}
                      {listing.city ? ` · ${listing.city}` : ""}
                    </div>
                  </div>
                  <Link
                    href={`/ad/${listing.id}`}
                    target="_blank"
                    className="shrink-0 text-[var(--color-link)] hover:opacity-80"
                    title="View on public site"
                  >
                    <FiExternalLink size={15} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
