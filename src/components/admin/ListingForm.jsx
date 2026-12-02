import Link from "next/link";
import AdminSelect from "./AdminSelect.jsx";
import AdminMultiSelect from "./AdminMultiSelect.jsx";
import { LISTING_STATUS_OPTIONS } from "./selectOptions.js";

export default function ListingForm({
  action,
  listing,
  categories = [],
  locations = [],
  submitLabel = "Save listing",
  isEdit = false
}) {
  const subcategoryOptions = categories.flatMap((category) =>
    (category.subcategories || []).map((sub) => ({
      value: `${category.slug}::${sub.slug}`,
      label: sub.name,
      group: category.name
    }))
  );

  const locationOptions = locations.map((location) => ({
    value: location.slug,
    label: location.name,
    group: location.groupName
  }));

  const subDefault = listing ? `${listing.categorySlug}::${listing.sub}` : "";

  return (
    <form action={action}>
      {isEdit && <input type="hidden" name="id" value={listing.id} />}

      <div className="a-card p-5 mb-5">
        <h2 className="text-[15px] font-bold m-0 mb-4 text-[var(--text-page)]">Listing details</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="a-label">Title</label>
            <input name="title" defaultValue={listing?.title || ""} className="a-input" required />
          </div>

          <div>
            <label className="a-label">Category / Subcategory</label>
            <AdminSelect
              name="sub"
              options={subcategoryOptions}
              defaultValue={subDefault}
              placeholder="Select category & subcategory"
              required
              ariaLabel="Category and subcategory"
            />
          </div>

          <div>
            <label className="a-label">Status</label>
            <AdminSelect
              name="status"
              options={LISTING_STATUS_OPTIONS}
              defaultValue={listing?.status || "APPROVED"}
              ariaLabel="Listing status"
            />
          </div>

          <div>
            <label className="a-label">Price</label>
            <input name="price" defaultValue={listing?.price || ""} className="a-input" />
          </div>

          <div>
            <label className="a-label">City</label>
            <input name="city" defaultValue={listing?.city || ""} className="a-input" />
          </div>

          <div>
            <label className="a-label">Zip code</label>
            <input name="zip" defaultValue={listing?.zip || ""} className="a-input" />
          </div>

          <div>
            <label className="a-label">Phone</label>
            <input name="phone" defaultValue={listing?.phone || ""} className="a-input" />
            <label className="flex items-center gap-2 mt-2 text-[12px] text-[var(--text-page-muted)] cursor-pointer">
              <input
                type="checkbox"
                name="phonePublic"
                value="1"
                defaultChecked={listing ? listing.phonePublic !== false : true}
              />
              Show phone number on the public ad
            </label>
          </div>

          <div>
            <label className="a-label">Posted in</label>
            <input name="postedIn" defaultValue={listing?.postedIn || ""} className="a-input" />
          </div>

          <div>
            <label className="a-label">Submitter name</label>
            <input name="contactName" defaultValue={listing?.contactName || ""} className="a-input" />
          </div>

          <div>
            <label className="a-label">Submitter email (private)</label>
            <input name="email" defaultValue={listing?.email || ""} className="a-input" />
          </div>

          <div className="md:col-span-2">
            <label className="a-label">Image URL</label>
            <input name="image" defaultValue={listing?.image || ""} className="a-input" placeholder="/uploads/example.jpg or https://..." />
            {listing?.image ? (
              <img
                src={listing.image}
                alt="Listing"
                className="mt-2 max-h-[140px] rounded-md border border-[var(--border-light)] object-contain"
              />
            ) : null}
          </div>

          <div>
            <label className="a-label">Created (display)</label>
            <input name="created" defaultValue={listing?.created || ""} className="a-input" />
          </div>

          <div>
            <label className="a-label">Updated (display)</label>
            <input name="updated" defaultValue={listing?.updated || ""} className="a-input" />
          </div>

          <div>
            <label className="a-label">Expires (display)</label>
            <input name="expires" defaultValue={listing?.expires || ""} className="a-input" />
          </div>

          <div>
            <label className="a-label">Views</label>
            <input name="views" defaultValue={listing?.views || "0"} className="a-input" />
          </div>

          <div className="md:col-span-2">
            <label className="a-label">Summary</label>
            <textarea
              name="summary"
              defaultValue={listing?.summary || ""}
              rows={2}
              className="a-input"
            />
          </div>

          <div className="md:col-span-2">
            <label className="a-label">Description</label>
            <textarea
              name="description"
              defaultValue={listing?.description || ""}
              rows={8}
              className="a-input"
            />
          </div>
        </div>
      </div>

      <div className="a-card p-5 mb-5">
        <h2 className="text-[15px] font-bold m-0 mb-1 text-[var(--text-page)]">Locations</h2>
        <p className="text-[12px] text-[var(--text-page-muted)] mt-0 mb-3">
          Where this ad appears on the public site. Search and select one or more locations.
        </p>
        <AdminMultiSelect
          name="locations"
          options={locationOptions}
          defaultValue={listing?.locations || []}
          placeholder="Select locations"
          searchable
          searchPlaceholder="Search cities, states..."
          selectedSuffix="locations selected"
          ariaLabel="Listing locations"
        />
      </div>

      <div className="flex items-center gap-3">
        <button type="submit" className="a-btn a-btn-primary">
          {submitLabel}
        </button>
        <Link href="/admin/listings" className="a-btn a-btn-ghost">
          Cancel
        </Link>
      </div>
    </form>
  );
}
