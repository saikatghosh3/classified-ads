import Link from "next/link";
import ListingForm from "@/components/admin/ListingForm.jsx";
import { prisma } from "@/lib/prisma";
import { getCategories } from "@/services/classifiedsApi.js";
import { createListingAction } from "../../../actions.js";

export const dynamic = "force-dynamic";

export default async function NewListingPage({ searchParams }) {
  const params = (await searchParams) || {};
  const [categories, locations] = await Promise.all([
    getCategories(),
    prisma.location.findMany({
      orderBy: [{ groupOrder: "asc" }, { orderIndex: "asc" }],
      select: { name: true, slug: true, groupName: true }
    })
  ]);

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-[24px] font-bold text-[var(--text-page)] m-0">Add Listing</h1>
          <p className="text-[13px] text-[var(--text-page-muted)] mt-1 mb-0">
            New listings appear first in their category and location.
          </p>
        </div>
        <Link
          href="/admin/listings"
          className="text-[13px] text-[var(--color-link)] no-underline hover:underline"
        >
          ← Back to listings
        </Link>
      </div>

      {params.error && (
        <div className="mb-4 px-4 py-2.5 rounded-lg border border-[rgba(198,40,40,0.35)] bg-[rgba(198,40,40,0.1)] text-[13px] text-[#c62828]">
          Please fill in the required fields (title and category).
        </div>
      )}

      <ListingForm
        action={createListingAction}
        categories={categories}
        locations={locations}
        submitLabel="Create listing"
      />
    </div>
  );
}
