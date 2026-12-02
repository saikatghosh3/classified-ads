import Link from "next/link";
import { prisma } from "@/lib/prisma";
import ConfirmButton from "@/components/admin/ConfirmButton.jsx";
import AdminPagination from "@/components/admin/AdminPagination.jsx";
import AdminSelect from "@/components/admin/AdminSelect.jsx";
import { LOCATION_GROUP_OPTIONS } from "@/components/admin/selectOptions.js";
import {
  createLocationAction,
  deleteLocationAction,
  createCityStateAction,
  deleteCityStateAction
} from "../../actions.js";

export const dynamic = "force-dynamic";

const LOCATION_PAGE_SIZE = 15;
const CITY_PAGE_SIZE = 20;

const input = "a-input";
const label = "a-label";

const messages = {
  created: "Location created.",
  updated: "Location updated.",
  deleted: "Location deleted.",
  "city-created": "City added.",
  "city-deleted": "City removed."
};

export default async function AdminLocationsPage({ searchParams }) {
  const params = (await searchParams) || {};

  const [locationTotal, cityTotal] = await Promise.all([
    prisma.location.count(),
    prisma.cityState.count()
  ]);

  const locationPages = Math.max(1, Math.ceil(locationTotal / LOCATION_PAGE_SIZE));
  const requestedLocationPage = Math.max(1, parseInt(params.lpage, 10) || 1);
  const locationPage = Math.min(requestedLocationPage, locationPages);

  const cityPages = Math.max(1, Math.ceil(cityTotal / CITY_PAGE_SIZE));
  const requestedCityPage = Math.max(1, parseInt(params.cpage, 10) || 1);
  const cityPage = Math.min(requestedCityPage, cityPages);

  const [locations, cityStates] = await Promise.all([
    prisma.location.findMany({
      orderBy: [{ groupOrder: "asc" }, { orderIndex: "asc" }, { id: "asc" }],
      skip: (locationPage - 1) * LOCATION_PAGE_SIZE,
      take: LOCATION_PAGE_SIZE
    }),
    prisma.cityState.findMany({
      orderBy: [{ stateOrder: "asc" }, { cityOrder: "asc" }, { id: "asc" }],
      skip: (cityPage - 1) * CITY_PAGE_SIZE,
      take: CITY_PAGE_SIZE
    })
  ]);

  const message = messages[params.ok];

  return (
    <div>
      <h1 className="text-[24px] font-bold text-[var(--text-page)] m-0 mb-1">Locations</h1>
      <p className="text-[13px] text-[var(--text-page-muted)] mt-0 mb-5">
        Manage cities/locations and the state to city dropdown.
      </p>

      {message && (
        <div className="mb-4 px-4 py-2.5 rounded-lg border border-[rgba(26,127,55,0.35)] bg-[rgba(26,127,55,0.1)] text-[13px] text-[#1a7f37]">
          {message}
        </div>
      )}

      <section className="a-card p-4 mb-8">
        <h2 className="text-[15px] font-bold m-0 mb-3 text-[var(--text-page)]">New location</h2>
        <form action={createLocationAction} className="grid grid-cols-2 md:grid-cols-6 gap-3 items-end">
          <div className="md:col-span-2">
            <label className={label}>Name</label>
            <input name="name" className={input} required />
          </div>
          <div>
            <label className={label}>Slug (optional)</label>
            <input name="slug" className={input} placeholder="auto" />
          </div>
          <div>
            <label className={label}>Group</label>
            <AdminSelect
              name="groupName"
              options={LOCATION_GROUP_OPTIONS}
              defaultValue="Popular US Cities"
              ariaLabel="Location group"
            />
          </div>
          <div>
            <label className={label}>Order</label>
            <div className="flex gap-2">
              <input name="orderIndex" type="number" defaultValue={0} className={input} />
              <button type="submit" className="shrink-0 a-btn a-btn-primary">
                Add
              </button>
            </div>
          </div>
        </form>
      </section>

      <section className="a-card p-4 mb-8">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[15px] font-bold m-0 text-[var(--text-page)]">
            Locations{" "}
            <span className="text-[12px] font-normal text-[var(--text-page-muted)]">
              ({locationTotal})
            </span>
          </h2>
        </div>

        <div className="overflow-x-auto rounded-lg border border-[var(--border-light)]">
          <table className="w-full border-collapse text-[13px]">
            <thead>
              <tr className="bg-[var(--bg-page-tertiary)] text-left text-[var(--text-page-muted)]">
                <th className="px-3 py-2 font-semibold">Name</th>
                <th className="px-3 py-2 font-semibold">Slug</th>
                <th className="px-3 py-2 font-semibold">Group</th>
                <th className="px-3 py-2 font-semibold w-[80px]">Order</th>
                <th className="px-3 py-2 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {locations.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-3 py-8 text-center text-[var(--text-page-muted)]">
                    No locations yet.
                  </td>
                </tr>
              )}
              {locations.map((location) => (
                <tr
                  key={location.id}
                  className="border-t border-[var(--border-light)] hover:bg-[var(--bg-page-hover)] transition-colors"
                >
                  <td className="px-3 py-2 font-medium text-[var(--text-page)]">{location.name}</td>
                  <td className="px-3 py-2 text-[var(--text-page-muted)]">{location.slug}</td>
                  <td className="px-3 py-2 text-[var(--text-page-muted)] whitespace-nowrap">
                    {location.groupName}
                  </td>
                  <td className="px-3 py-2 text-[var(--text-page-muted)]">#{location.orderIndex}</td>
                  <td className="px-3 py-2">
                    <div className="flex gap-1.5 justify-end">
                      <Link
                        href={`/admin/locations/${location.id}`}
                        className="a-btn a-btn-sm a-btn-ghost"
                      >
                        Edit
                      </Link>
                      <form action={deleteLocationAction}>
                        <input type="hidden" name="id" value={location.id} />
                        <ConfirmButton
                          message={`Delete location "${location.name}"?`}
                          className="a-btn a-btn-sm a-btn-danger-ghost"
                        >
                          Delete
                        </ConfirmButton>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <AdminPagination
          currentPage={locationPage}
          totalPages={locationPages}
          totalItems={locationTotal}
          pageSize={LOCATION_PAGE_SIZE}
          hrefForPage={(page) => {
            const sp = new URLSearchParams();
            if (page > 1) sp.set("lpage", String(page));
            if (cityPage > 1) sp.set("cpage", String(cityPage));
            const q = sp.toString();
            return q ? `/admin/locations?${q}` : "/admin/locations";
          }}
        />
      </section>

      <section className="a-card p-4">
        <h2 className="text-[15px] font-bold m-0 mb-3 text-[var(--text-page)]">
          State to City dropdown{" "}
          <span className="text-[12px] font-normal text-[var(--text-page-muted)]">({cityTotal})</span>
        </h2>

        <form action={createCityStateAction} className="grid grid-cols-2 md:grid-cols-5 gap-3 items-end mb-4">
          <div>
            <label className={label}>State</label>
            <input name="state" className={input} required />
          </div>
          <div>
            <label className={label}>City</label>
            <input name="city" className={input} required />
          </div>
          <div>
            <label className={label}>State order</label>
            <input name="stateOrder" type="number" defaultValue={0} className={input} />
          </div>
          <div>
            <label className={label}>City order</label>
            <input name="cityOrder" type="number" defaultValue={0} className={input} />
          </div>
          <div>
            <button type="submit" className="a-btn a-btn-primary">
              Add city
            </button>
          </div>
        </form>

        <div className="overflow-x-auto rounded-lg border border-[var(--border-light)]">
          <table className="w-full border-collapse text-[13px]">
            <thead>
              <tr className="bg-[var(--bg-page-tertiary)] text-left text-[var(--text-page-muted)]">
                <th className="px-3 py-2 font-semibold">State</th>
                <th className="px-3 py-2 font-semibold">City</th>
                <th className="px-3 py-2 font-semibold w-[90px]">State order</th>
                <th className="px-3 py-2 font-semibold w-[90px]">City order</th>
                <th className="px-3 py-2 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {cityStates.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-3 py-8 text-center text-[var(--text-page-muted)]">
                    No cities yet.
                  </td>
                </tr>
              )}
              {cityStates.map((row) => (
                <tr
                  key={row.id}
                  className="border-t border-[var(--border-light)] hover:bg-[var(--bg-page-hover)] transition-colors"
                >
                  <td className="px-3 py-1.5 font-medium text-[var(--text-page)]">{row.state}</td>
                  <td className="px-3 py-1.5 text-[var(--text-page)]">{row.city}</td>
                  <td className="px-3 py-1.5 text-[var(--text-page-muted)]">{row.stateOrder}</td>
                  <td className="px-3 py-1.5 text-[var(--text-page-muted)]">{row.cityOrder}</td>
                  <td className="px-3 py-1.5">
                    <div className="flex justify-end">
                      <form action={deleteCityStateAction}>
                        <input type="hidden" name="id" value={row.id} />
                        <ConfirmButton
                          message={`Remove "${row.city}, ${row.state}"?`}
                          className="a-btn a-btn-sm a-btn-danger-ghost"
                        >
                          Remove
                        </ConfirmButton>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <AdminPagination
          currentPage={cityPage}
          totalPages={cityPages}
          totalItems={cityTotal}
          pageSize={CITY_PAGE_SIZE}
          hrefForPage={(page) => {
            const sp = new URLSearchParams();
            if (locationPage > 1) sp.set("lpage", String(locationPage));
            if (page > 1) sp.set("cpage", String(page));
            const q = sp.toString();
            return q ? `/admin/locations?${q}` : "/admin/locations";
          }}
        />
      </section>
    </div>
  );
}
