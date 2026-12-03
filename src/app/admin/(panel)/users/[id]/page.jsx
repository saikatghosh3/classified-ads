import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ConfirmButton from "@/components/admin/ConfirmButton.jsx";
import {
  approveUserAction,
  rejectUserAction,
  pendingUserAction,
  blockUserAction,
  updateUserAction,
  deleteUserAction
} from "../../../actions.js";

export const dynamic = "force-dynamic";

const okMessages = {
  updated: "Customer details updated.",
  approved: "Customer approved. They can now sign in.",
  rejected: "Customer registration rejected.",
  pending: "Customer moved back to pending.",
  blocked: "Customer blocked. Any active session is revoked."
};

const errorMessages = {
  missing: "That customer no longer exists.",
  "invalid-name": "Enter a full name between 2 and 120 characters.",
  "invalid-email": "Enter a valid email address.",
  "invalid-password":
    "The new password must be at least 8 characters and no more than 72 bytes.",
  "email-taken": "Another customer already uses that email address.",
  "update-failed": "Customer details could not be updated. Please try again.",
  "delete-failed": "The customer could not be deleted. Please try again.",
  "invalid-status": "The requested account status is invalid."
};

function formatDate(date) {
  if (!date) return "-";
  return new Date(date).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric"
  });
}

function formatDateTime(date) {
  if (!date) return "-";
  return new Date(date).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });
}

function StatusBadge({ status }) {
  return <span className={`a-badge a-badge-${status.toLowerCase()}`}>{status}</span>;
}

function Field({ label, children }) {
  return (
    <div>
      <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-page-faint)]">
        {label}
      </div>
      <div className="text-[14px] text-[var(--text-page)] mt-1 break-words">{children}</div>
    </div>
  );
}

function signInMethod(user) {
  if (user.facebookId && user.passwordHash) return "Facebook and email password";
  if (user.facebookId) return "Facebook";
  return "Email password";
}

export default async function AdminUserDetailPage({ params, searchParams }) {
  const { id } = await params;
  const query = (await searchParams) || {};
  const userId = parseInt(id, 10);

  if (!Number.isInteger(userId) || userId < 1) notFound();

  const user = await prisma.user.findUnique({ where: { id: userId } });

  if (!user) notFound();

  const listingCount = user.email
    ? await prisma.listing.count({ where: { email: user.email } })
    : 0;

  const returnTo = `/admin/users/${user.id}`;
  const displayName = user.name || user.email;
  const successMessage = query.ok
    ? okMessages[query.ok] || "Customer updated."
    : "";
  const errorMessage = query.error
    ? errorMessages[query.error] || "Something went wrong. Please try again."
    : "";
  const deleteWarning =
    listingCount > 0
      ? `Delete customer "${displayName}"? Their ${listingCount} listing${
          listingCount === 1 ? "" : "s"
        } will remain on the site because listings are not linked to customer accounts. This cannot be undone.`
      : `Delete customer "${displayName}"? This permanently removes their account and cannot be undone.`;

  const statusActions = [
    {
      status: "APPROVED",
      label: "Approve",
      action: approveUserAction,
      className: "a-btn a-btn-success"
    },
    {
      status: "PENDING",
      label: "Set pending",
      action: pendingUserAction,
      className: "a-btn a-btn-ghost"
    },
    {
      status: "REJECTED",
      label: "Reject",
      action: rejectUserAction,
      className: "a-btn a-btn-warning"
    },
    {
      status: "BLOCKED",
      label: "Block",
      action: blockUserAction,
      className: "a-btn a-btn-danger"
    }
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h1 className="text-[24px] font-bold text-[var(--text-page)] m-0">Customer details</h1>
          <p className="text-[13px] text-[var(--text-page-muted)] mt-1 mb-0">
            Account #{user.id} · registered {formatDate(user.createdAt)}
          </p>
        </div>
        <Link href="/admin/users" className="a-btn a-btn-ghost">
          ← Back to customers
        </Link>
      </div>

      {successMessage && (
        <div className="mb-4 px-4 py-2.5 rounded-lg border border-[rgba(26,127,55,0.35)] bg-[rgba(26,127,55,0.1)] text-[13px] text-[#1a7f37] dark:text-[#5ddc8b]">
          {successMessage}
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="mb-4 px-4 py-2.5 rounded-lg border border-[var(--border-error)] bg-[var(--bg-error)] text-[13px] text-[var(--text-error)]"
        >
          {errorMessage}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <section className="xl:col-span-2 a-card p-5">
          <div className="flex items-start justify-between gap-3 mb-5">
            <div className="flex items-center gap-3 min-w-0">
              <span className="h-12 w-12 shrink-0 rounded-full bg-[var(--color-orange)] text-white text-[18px] font-bold inline-flex items-center justify-center">
                {displayName.slice(0, 1).toUpperCase()}
              </span>
              <div className="min-w-0">
                <h2 className="text-[18px] font-bold m-0 text-[var(--text-page)] truncate">
                  {user.name || "(no name)"}
                </h2>
                <div className="text-[13px] text-[var(--text-page-muted)] truncate">
                  {user.email}
                </div>
              </div>
            </div>
            <StatusBadge status={user.status} />
          </div>

          <form
            action={updateUserAction}
            className="grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            <input type="hidden" name="id" value={user.id} />
            <input type="hidden" name="returnTo" value={returnTo} />

            <div>
              <label htmlFor="user-name" className="a-label">
                Full name
              </label>
              <input
                id="user-name"
                name="name"
                defaultValue={user.name}
                className="a-input"
                required
                minLength={2}
                maxLength={120}
              />
            </div>

            <div>
              <label htmlFor="user-email" className="a-label">
                Email
              </label>
              <input
                id="user-email"
                name="email"
                type="email"
                defaultValue={user.email}
                className="a-input"
                required
                maxLength={190}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="user-password" className="a-label">
                New password (optional)
              </label>
              <input
                id="user-password"
                name="password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                className="a-input"
              />
              <p className="text-[12px] text-[var(--text-page-muted)] mt-1.5 mb-0">
                {user.passwordHash
                  ? "Leave blank to keep the current password."
                  : "This account currently signs in with Facebook only. Set a password to enable email sign-in."}
              </p>
            </div>

            <div className="sm:col-span-2">
              <button type="submit" className="a-btn a-btn-primary">
                Save changes
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-6 pt-5 border-t border-[var(--border-light)]">
            <Field label="Customer ID">#{user.id}</Field>
            <Field label="Sign-in method">{signInMethod(user)}</Field>
            <Field label="Registered on">{formatDateTime(user.createdAt)}</Field>
            <Field label="Last updated">{formatDateTime(user.updatedAt)}</Field>
            <Field label="Last sign-in">{formatDateTime(user.lastLoginAt)}</Field>
            <Field label="Listings using this email">
              {listingCount > 0 ? (
                <Link
                  href={`/admin/listings?q=${encodeURIComponent(user.email)}`}
                  className="text-[var(--color-link)] no-underline hover:underline"
                >
                  {listingCount} listing{listingCount === 1 ? "" : "s"}
                </Link>
              ) : (
                "0 listings"
              )}
            </Field>
          </div>
        </section>

        <section className="a-card p-5">
          <h2 className="text-[15px] font-bold m-0 mb-1 text-[var(--text-page)]">
            Access control
          </h2>
          <p className="text-[12px] text-[var(--text-page-muted)] mt-0 mb-4">
            Approve the account to allow sign-in. Reject, set pending or block to revoke access.
            Blocking also ends any active session on the next request.
          </p>

          <div className="flex flex-col gap-2">
            {statusActions.map((item) => {
              const disabled = user.status === item.status;
              return (
                <form key={item.status} action={item.action}>
                  <input type="hidden" name="id" value={user.id} />
                  <input type="hidden" name="returnTo" value={returnTo} />
                  <button
                    type="submit"
                    disabled={disabled}
                    className={`${item.className} w-full`}
                  >
                    {disabled ? `${item.label} (current)` : item.label}
                  </button>
                </form>
              );
            })}
          </div>
        </section>
      </div>

      <section className="mt-6 a-card p-5 border-[var(--border-error)]">
        <h2 className="text-[15px] font-bold m-0 mb-1 text-[var(--text-error)]">
          Danger zone
        </h2>
        <p className="text-[12px] text-[var(--text-page-muted)] mt-0 mb-4">
          Deleting this customer permanently removes their account and sign-in access. Their active
          session ends immediately, but listings that use this email are not deleted.
        </p>
        <form action={deleteUserAction}>
          <input type="hidden" name="id" value={user.id} />
          <input type="hidden" name="returnTo" value="/admin/users" />
          <ConfirmButton message={deleteWarning} className="a-btn a-btn-danger">
            Delete customer
          </ConfirmButton>
        </form>
      </section>
    </div>
  );
}
