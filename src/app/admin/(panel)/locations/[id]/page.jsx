import Link from "next/link";
import { prisma } from "@/lib/prisma";
import ConfirmButton from "@/components/admin/ConfirmButton.jsx";
import AdminSelect from "@/components/admin/AdminSelect.jsx";
import { LOCATION_GROUP_OPTIONS } from "@/components/admin/selectOptions.js";
import { updateLocationAction, deleteLocationAction } from "../../../actions.js";

export const dynamic = "force-dynamic";

const input = "a-input";
const label = "a-label";

export default async function EditLocationPage({ params, searchParams }) {
  const { id } = await params;
  const query = (await searchParams) || {};
  const locationId = parseInt(id, 10) || 0;

  const location = await prisma.location.findUnique({ where: { id: locationId } });

  if (!location) {
    return (
      <div>
        <h1 className="text-[24px] font-bold text-[var(--text-page)] m-0">Location not found</h1>
        <Link
          href="/admin/locations"
          className="inline-block mt-4 text-[13px] text-[var(--color-link)] no-underline hover:underline"
        >
          ← Back to locations
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-[24px] font-bold text-[var(--text-page)] m-0">{location.name}</h1>
          <p className="text-[13px] text-[var(--text-page-muted)] mt-1 mb-0">
            {location.groupName}
          </p>
        </div>
        <Link
          href="/admin/locations"
          className="text-[13px] text-[var(--color-link)] no-underline hover:underline"
        >
          ← Back to locations
        </Link>
      </div>

      {query.ok && (
        <div className="mb-4 px-4 py-2.5 rounded-lg border border-[rgba(26,127,55,0.35)] bg-[rgba(26,127,55,0.1)] text-[13px] text-[#1a7f37] dark:text-[#5ddc8b]">
          Location updated.
        </div>
      )}

      <form
        action={updateLocationAction}
        className="max-w-[720px] grid grid-cols-2 md:grid-cols-4 gap-3 items-end mb-8"
      >
        <input type="hidden" name="id" value={location.id} />
        <div className="md:col-span-2">
          <label className={label}>Name</label>
          <input name="name" defaultValue={location.name} className={input} required />
        </div>
        <div>
          <label className={label}>Slug</label>
          <input name="slug" defaultValue={location.slug} className={input} />
        </div>
        <div>
          <label className={label}>Group</label>
          <AdminSelect
            name="groupName"
            options={LOCATION_GROUP_OPTIONS}
            defaultValue={location.groupName}
            ariaLabel="Location group"
          />
        </div>
        <div>
          <label className={label}>Group order</label>
          <input name="groupOrder" type="number" defaultValue={location.groupOrder} className={input} />
        </div>
        <div>
          <label className={label}>Order</label>
          <input name="orderIndex" type="number" defaultValue={location.orderIndex} className={input} />
        </div>
        <div className="md:col-span-2">
          <button type="submit" className="a-btn a-btn-primary">
            Save changes
          </button>
        </div>
      </form>

      <form action={deleteLocationAction} className="pt-6 border-t border-[var(--border-light)]">
        <input type="hidden" name="id" value={location.id} />
        <ConfirmButton
          message={`Delete location "${location.name}"? This cannot be undone.`}
          className="a-btn a-btn-danger"
        >
          Delete this location
        </ConfirmButton>
      </form>
    </div>
  );
}
