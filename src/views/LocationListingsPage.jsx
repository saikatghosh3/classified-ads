import Link from "next/link";
import Footer from "../components/Footer.jsx";
import ListingRows from "../components/ListingRows.jsx";
import Pagination from "../components/Pagination.jsx";

export default function LocationListingsPage({ locationName, listings, currentPage, totalPages, totalListings, nearbyLocations }) {
  return (
    <main className="w-[1025px] mx-auto max-[900px]:w-[calc(100%_-_20px)] max-[900px]:max-w-[760px] max-[900px]:overflow-x-hidden">
      <div className="grid grid-cols-[765px_235px] gap-[28px] max-[900px]:grid-cols-1">
        <section className="pt-[3px]">
          <h1 className="text-[var(--color-heading)]">{locationName}</h1>
          <ListingRows listings={listings} withImages />
          <Pagination currentPage={currentPage} totalPages={totalPages} totalListings={totalListings} />
        </section>
        {Array.isArray(nearbyLocations) && nearbyLocations.length > 0 && (
          <aside className="pt-5 pl-[30px] text-[14px] max-[900px]:pt-0">
            <div className="mb-5 max-[900px]:hidden">
              <div className="text-[var(--text-label)] mb-[5px] text-[14px]">Nearby Locations</div>
              <ul className="list-none p-0 m-0 flex flex-col gap-[3px]">
                {nearbyLocations.map((loc) => (
                  <li key={loc.slug}>
                    <Link href={`/location/${loc.slug}`} className="no-underline text-[var(--color-link)] text-[14px] hover:underline">{loc.name}</Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        )}
      </div>
      <Footer />
    </main>
  );
}
