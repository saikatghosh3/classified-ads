import Link from "next/link";
import { FiTrash2 } from "react-icons/fi";
import { prisma } from "@/lib/prisma";
import ConfirmButton from "@/components/admin/ConfirmButton.jsx";
import AdminPagination from "@/components/admin/AdminPagination.jsx";
import AdminSelect from "@/components/admin/AdminSelect.jsx";
import { PAGE_SIZE_OPTIONS } from "@/components/admin/selectOptions.js";
import {
  approveUserAction,
  rejectUserAction,
  pendingUserAction,
  blockUserAction,
  deleteUserAction
} from "../../actions.js";

export const dynamic = "force-dynamic";

const PAGE_SIZES = [20, 50, 100];
const STATUSES = ["PENDING", "APPROVED", "REJECTED", "BLOCKED"];

const flashMessage = {
  approved: "Customer approved. They can now sign in.",
  rejected: "Customer registration rejected.",
  pending: "Customer moved back to pending.",
  blocked: "Customer blocked. Any active session is revoked.",
  deleted: "Customer deleted."
};

const flashError = {
  missing: "That customer no longer exists. The list has been refreshed.",
  "delete-failed": "The customer could not be deleted. Please try again.",
  "invalid-status": "The requested account status is invalid."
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
  return str ? `/admin/users?${str}` : "/admin/users";
}

function formatDate(date) {
  if (!date) return "-";
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

export default async function AdminUsersPage({ searchParams }) {
  const params = (await searchParams) || {};

  const status = STATUSES.includes(params.status) ? params.status : "";
  const q = (params.q || "").trim();
  const perRaw = parseInt(params.per, 10);
  const pageSize = PAGE_SIZES.includes(perRaw) ? perRaw : 20;
  const page = Math.max(1, parseInt(params.page, 10) || 1);

  const numericQ = Number(q);
  const searchWhere = q
    ? {
        OR: [
          { name: { contains: q } },
          { email: { contains: q } },
          ...(Number.isInteger(numericQ) && numericQ > 0 ? [{ id: numericQ }] : [])
        ]
      }
    : {};

  const groups = await prisma.user.groupBy({
    by: ["status"],
    where: searchWhere,
    _count: { _all: true }
  });
  const counts = { PENDING: 0, APPROVED: 0, REJECTED: 0, BLOCKED: 0 };
  for (const group of groups) {
    if (group.status in counts) counts[group.status] = group._count._all;
  }
  const totalAll = counts.PENDING + counts.APPROVED + counts.REJECTED + counts.BLOCKED;

  const where = status ? { ...searchWhere, status } : searchWhere;
  const total = status ? counts[status] : totalAll;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, totalPages);

  const users = await prisma.user.findMany({
    where,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    skip: (currentPage - 1) * pageSize,
    take: pageSize,
    select: {
      id: true,
      name: true,
      email: true,
      status: true,
      lastLoginAt: true,
      createdAt: true
    }
  });

  const flash = flashMessage[params.ok];
  const errorFlash = flashError[params.error];
  const returnTo = `/admin/users${buildQuery({
    status,
    q,
    per: pageSize,
    page: currentPage
  })}`;

  const tabs = [
    { value: "", label: "All", count: totalAll },
    { value: "PENDING", label: "Pending", count: counts.PENDING },
    { value: "APPROVED", label: "Approved", count: counts.APPROVED },
    { value: "REJECTED", label: "Rejected", count: counts.REJECTED },
    { value: "BLOCKED", label: "Blocked", count: counts.BLOCKED }
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h1 className="text-[24px] font-bold text-[var(--text-page)] m-0">Customers</h1>
          <p className="text-[13px] text-[var(--text-page-muted)] mt-1 mb-0">
            {totalAll} registered customer{totalAll === 1 ? "" : "s"} - review new sign-ups and
            control who can access the site.
          </p>
        </div>
      </div>

      {flash && (
        <div className="mb-4 px-4 py-2.5 rounded-lg border border-[rgba(26,127,55,0.35)] bg-[rgba(26,127,55,0.1)] text-[13px] text-[#1a7f37] dark:text-[#5ddc8b]">
          {flash}
        </div>
      )}

      {errorFlash && (
        <div
          role="alert"
          className="mb-4 px-4 py-2.5 rounded-lg border border-[var(--border-error)] bg-[var(--bg-error)] text-[13px] text-[var(--text-error)]"
        >
          {errorFlash}
        </div>
      )}

      {status === "PENDING" && !flash && !errorFlash && (
        <div className="mb-4 px-4 py-2.5 rounded-lg border border-[var(--color-orange)] bg-[rgba(255,121,0,0.08)] text-[12px] text-[var(--text-page-muted)]">
          These customers registered but are not approved yet. Approve them to allow sign-in, or
          reject/block the account.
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
            placeholder="Search name, email, id"
            className="a-input !w-[220px]"
          />
          <AdminSelect
            name="per"
            options={PAGE_SIZE_OPTIONS}
            defaultValue={String(pageSize)}
            className="!w-[110px]"
            ariaLabel="Customers per page"
          />
          <button type="submit" className="a-btn a-btn-ghost">
            Filter
          </button>
          {(q || status || pageSize !== 20) && (
            <Link href="/admin/users" className="a-btn a-btn-ghost">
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
                <th className="px-4 py-2.5 font-semibold">Customer</th>
                <th className="px-3 py-2.5 font-semibold">Status</th>
                <th className="px-3 py-2.5 font-semibold">Registered</th>
                <th className="px-3 py-2.5 font-semibold">Last sign-in</th>
                <th className="px-4 py-2.5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-[var(--text-page-muted)]">
                    No customers match your filters.
                  </td>
                </tr>
              )}
              {users.map((user) => {
                const initial = (user.name || user.email || "?").slice(0, 1).toUpperCase();
                return (
                  <tr
                    key={user.id}
                    className="border-t border-[var(--border-light)] align-middle hover:bg-[var(--bg-page-hover)] transition-colors"
                  >
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="h-8 w-8 shrink-0 rounded-full bg-[var(--bg-page-tertiary)] text-[var(--text-page)] text-[12px] font-bold inline-flex items-center justify-center">
                          {initial}
                        </span>
                        <div className="min-w-0">
                          <div className="font-semibold text-[var(--text-page)] max-w-[260px] truncate">
                            {user.name || "(no name)"}
                          </div>
                          <div className="text-[11px] text-[var(--text-page-muted)] max-w-[260px] truncate">
                            {user.email}
                          </div>
                          <div className="text-[11px] text-[var(--text-page-faint)]">
                            #{user.id}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className={`a-badge a-badge-${user.status.toLowerCase()}`}>
                        {user.status}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-[var(--text-page-muted)] whitespace-nowrap">
                      {formatDate(user.createdAt)}
                    </td>
                    <td className="px-3 py-2.5 text-[var(--text-page-muted)] whitespace-nowrap">
                      {formatDate(user.lastLoginAt)}
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex flex-wrap gap-1.5 justify-end">
                        {user.status !== "APPROVED" && (
                          <form action={approveUserAction}>
                            <input type="hidden" name="id" value={user.id} />
                            <input type="hidden" name="returnTo" value={returnTo} />
                            <button type="submit" className="a-btn a-btn-sm a-btn-success">
                              Approve
                            </button>
                          </form>
                        )}
                        {user.status !== "REJECTED" && (
                          <form action={rejectUserAction}>
                            <input type="hidden" name="id" value={user.id} />
                            <input type="hidden" name="returnTo" value={returnTo} />
                            <button type="submit" className="a-btn a-btn-sm a-btn-warning">
                              Reject
                            </button>
                          </form>
                        )}
                        {user.status !== "PENDING" && (
                          <form action={pendingUserAction}>
                            <input type="hidden" name="id" value={user.id} />
                            <input type="hidden" name="returnTo" value={returnTo} />
                            <button type="submit" className="a-btn a-btn-sm a-btn-ghost">
                              Pending
                            </button>
                          </form>
                        )}
                        {user.status !== "BLOCKED" && (
                          <form action={blockUserAction}>
                            <input type="hidden" name="id" value={user.id} />
                            <input type="hidden" name="returnTo" value={returnTo} />
                            <button type="submit" className="a-btn a-btn-sm a-btn-danger-ghost">
                              Block
                            </button>
                          </form>
                        )}
                        <Link
                          href={`/admin/users/${user.id}`}
                          className="a-btn a-btn-sm a-btn-ghost"
                        >
                          Edit
                        </Link>
                        <form action={deleteUserAction}>
                          <input type="hidden" name="id" value={user.id} />
                          <input type="hidden" name="returnTo" value={returnTo} />
                          <ConfirmButton
                            message={`Delete customer "${user.name || user.email}"? This cannot be undone.`}
                            className="a-btn a-btn-sm a-btn-danger-ghost"
                          >
                            <FiTrash2 size={14} />
                          </ConfirmButton>
                        </form>
                      </div>
                    </td>
                  </tr>
                );
              })}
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
          `/admin/users${buildQuery({ status, q, per: pageSize, page: target })}`
        }
      />
    </div>
  );
}
