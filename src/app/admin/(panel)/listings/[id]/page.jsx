import Link from "next/link";
import ListingForm from "@/components/admin/ListingForm.jsx";
import { prisma } from "@/lib/prisma";
import { getCategories } from "@/services/classifiedsApi.js";
import { updateListingAction, deleteListingAction } from "../../../actions.js";
import ConfirmButton from "@/components/admin/ConfirmButton.jsx";

export const dynamic = "force-dynamic";

export default async function EditListingPage({ params, searchParams }) {
  const { id } = await params;
  const query = (await searchParams) || {};

  const [listing, categories, locations] = await Promise.all([
    prisma.listing.findUnique({ where: { id }, include: { locationLinks: true } }),
    getCategories(),
    prisma.location.findMany({
      orderBy: [{ groupOrder: "asc" }, { orderIndex: "asc" }],
      select: { name: true, slug: true, groupName: true }
    })
  ]);

  if (!listing) {
    return (
      <div>
        <h1 className="text-[24px] font-bold text-[var(--text-page)] m-0">Listing not found</h1>
        <Link
          href="/admin/listings"
          className="inline-block mt-4 text-[13px] text-[var(--color-link)] no-underline hover:underline"
        >
          ← Back to listings
        </Link>
      </div>
    );
  }

  const viewModel = {
    id: listing.id,
    categorySlug: listing.categorySlug,
    sub: listing.sub,
    title: listing.title,
    price: listing.price,
    summary: listing.summary,
    description: listing.description,
    city: listing.city,
    zip: listing.zip,
    phone: listing.phone,
    phonePublic: listing.phonePublic,
    contactName: listing.contactName,
    email: listing.email,
    image: listing.image,
    postedIn: listing.postedIn,
    created: listing.created,
    updated: listing.updated,
    expires: listing.expires,
    views: listing.views,
    status: listing.status,
    locations: listing.locationLinks.map((link) => link.locationSlug)
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-[24px] font-bold text-[var(--text-page)] m-0">Edit Listing</h1>
          <p className="text-[13px] text-[var(--text-page-muted)] mt-1 mb-0">
            #{listing.id} · priority {listing.priority}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href={`/ad/${listing.id}`}
            target="_blank"
            className="text-[13px] text-[var(--color-link)] no-underline hover:underline"
          >
            View on site ↗
          </Link>
          <Link
            href="/admin/listings"
            className="text-[13px] text-[var(--color-link)] no-underline hover:underline"
          >
            ← Back
          </Link>
        </div>
      </div>

      {query.ok && (
        <div className="mb-4 px-4 py-2.5 rounded-lg border border-[rgba(26,127,55,0.35)] bg-[rgba(26,127,55,0.1)] text-[13px] text-[#1a7f37]">
          Listing updated.
        </div>
      )}

      <ListingForm
        action={updateListingAction}
        listing={viewModel}
        categories={categories}
        locations={locations}
        submitLabel="Save changes"
        isEdit
      />

      <form action={deleteListingAction} className="mt-8 pt-6 border-t border-[var(--border-light)]">
        <input type="hidden" name="id" value={listing.id} />
        <input type="hidden" name="returnTo" value="/admin/listings" />
        <ConfirmButton
          message={`Delete "${listing.title}"? This cannot be undone.`}
          className="a-btn a-btn-danger"
        >
          Delete this listing
        </ConfirmButton>
      </form>
    </div>
  );
}
