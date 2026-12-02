import Footer from "../components/Footer.jsx";
import ListingRows from "../components/ListingRows.jsx";
import Pagination from "../components/Pagination.jsx";
import { getCategory } from "../services/classifiedsApi.js";

export default async function SearchResultsPage({ query, categorySlug, subCategorySlug, listings, currentPage, totalPages, totalListings }) {
  const category = categorySlug ? await getCategory(categorySlug) : null;
  const subcategories = category && Array.isArray(category.subcategories) ? category.subcategories : [];
  const subcategory = subCategorySlug ? subcategories.find(s => s.slug === subCategorySlug) : null;

  let heading = "Search results";
  if (query && category) {
    heading = `Search results for "${query}" in ${category.name}`;
  } else if (query) {
    heading = `Search results for "${query}"`;
  } else if (subcategory && category) {
    heading = `${category.name} - ${subcategory.name}`;
  } else if (category) {
    heading = `All ${category.name}`;
  }

  let subtitle = "";
  if (totalListings > 0) {
    subtitle = `Found ${totalListings} result${totalListings === 1 ? "" : "s"}`;
    if (query) subtitle += ` for "${query}"`;
    if (category) subtitle += ` in ${category.name}`;
    if (subcategory) subtitle += ` - ${subcategory.name}`;
  } else {
    subtitle = `No results found`;
    if (query) subtitle += ` for "${query}"`;
    if (category) subtitle += ` in ${category.name}`;
    if (subcategory) subtitle += ` - ${subcategory.name}`;
    subtitle += ". Try different keywords.";
  }

  return (
    <main className="w-[1025px] mx-auto max-[900px]:w-[calc(100%_-_20px)] max-[900px]:max-w-[760px] max-[900px]:overflow-x-hidden">
      <h1>{heading}</h1>
      <div className="h-[15px] mt-[-7px] bg-[var(--bg-supplemental)] border border-[var(--border-supplemental)] text-[var(--text-page)] text-[12px] italic text-center">{subtitle}</div>
      <ListingRows listings={listings} withImages />
      <Pagination currentPage={currentPage} totalPages={totalPages} totalListings={totalListings} />
      <Footer />
    </main>
  );
}
