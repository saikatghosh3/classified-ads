import Link from "next/link";
import CategoryBlock from "../components/CategoryBlock.jsx";
import FiltersBox from "../components/FiltersBox.jsx";
import Footer from "../components/Footer.jsx";
import ListingRows from "../components/ListingRows.jsx";
import Pagination from "../components/Pagination.jsx";
import CategoryIcon from "../components/CategoryIcon.jsx";

const mobileSubcatColors = {
  green: "bg-[var(--cat-green)] hover:bg-[var(--cat-green-hover)]",
  orange: "bg-[var(--color-orange)] hover:bg-[var(--color-orange-hover)]",
  blue: "bg-[var(--cat-blue)] hover:bg-[var(--cat-blue-hover)]",
  cyan: "bg-[var(--cat-cyan)] hover:bg-[var(--cat-cyan-hover)]"
};

export default function ListingsPage({ category, subCategory, listings, currentPage, totalPages, totalListings, categorySlug, subCategorySlug }) {
  const isSpecificSubcategory = Boolean(
    subCategorySlug && subCategorySlug !== `all-${categorySlug}` && subCategorySlug !== categorySlug
  );
  const withImages = isSpecificSubcategory;
  const subcategories = Array.isArray(category.subcategories) ? category.subcategories : [];

  return (
    <main className="w-[1025px] mx-auto max-[900px]:w-full max-[900px]:p-0">
      {!isSpecificSubcategory && (
        <div className="hidden max-[900px]:flex max-[900px]:flex-col w-full">
          <div className="flex flex-row items-center justify-center p-[14px_0_10px] text-[20px] text-[var(--color-heading)] gap-3">
            <CategoryIcon icon={category.icon} color={category.color} />
            <span className="text-[20px] text-[var(--color-heading)]">All {category.name}</span>
          </div>
          <div className="flex flex-col w-full p-[0_8px] gap-[5px]">
            {subcategories
              .filter((item) => item.name !== "All Vehicles")
              .map((item) => (
                <Link
                  key={item.slug}
                  href={`/category/${category.slug}/${item.slug}`}
                  className={`block w-full p-[13px_16px] no-underline text-[var(--text-header)] text-[15px] font-normal rounded-[6px] border-b-0 ${mobileSubcatColors[category.color] ?? ""}`}
                >
                  {item.name}
                </Link>
              ))}
          </div>
          <Footer />
        </div>
      )}

      <div className={`grid grid-cols-[765px_235px] gap-[28px] max-[900px]:grid-cols-1 ${!isSpecificSubcategory ? "max-[900px]:hidden" : ""}`}>
        <section className="pt-[3px]">
          <div className={isSpecificSubcategory ? "max-[900px]:hidden" : ""}>
            <CategoryBlock category={category} compact />
          </div>
          {isSpecificSubcategory ? <div className="h-[15px] mt-[-7px] bg-[var(--bg-supplemental)] border border-[var(--border-supplemental)] text-[var(--text-page)] text-[12px] italic text-center">Supplemental results for London {subCategory.name}</div> : null}
          <ListingRows listings={listings} withImages={withImages} />
          <Pagination currentPage={currentPage} totalPages={totalPages} totalListings={totalListings} />
        </section>
        <aside className="pt-5 pl-[30px] text-[14px] max-[900px]:pt-0">
          {!isSpecificSubcategory ? <FiltersBox /> : null}
          {isSpecificSubcategory && (
            <div className="mb-5 max-[900px]:hidden">
              <div className="text-[var(--text-label)] mb-[5px] text-[14px]">Nearby Locations</div>
              <ul className="list-none p-0 m-0 flex flex-col gap-[3px]">
                <li><Link href="/location/orlando" className="no-underline text-[var(--color-link)] text-[14px] hover:underline">Orlando</Link></li>
                <li><Link href="/location/space-coast" className="no-underline text-[var(--color-link)] text-[14px] hover:underline">Space Coast</Link></li>
                <li><Link href="/location/ocala" className="no-underline text-[var(--color-link)] text-[14px] hover:underline">Ocala</Link></li>
                <li><Link href="/location/gainesville" className="no-underline text-[var(--color-link)] text-[14px] hover:underline">Gainesville</Link></li>
                <li><Link href="/location/jacksonville" className="no-underline text-[var(--color-link)] text-[14px] hover:underline">Jacksonville</Link></li>
              </ul>
            </div>
          )}
          {!isSpecificSubcategory && (
            <div className="mt-[188px] pl-[6px] text-[var(--text-page)] text-[14px] max-[900px]:mt-5">
              <a href="#">Create your own ad</a> in London<br />
              {subCategory.name}. It's easy and<br />free!
            </div>
          )}
        </aside>
      </div>
      {isSpecificSubcategory && <Footer rss />}
    </main>
  );
}
