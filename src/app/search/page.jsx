export const dynamic = "force-dynamic";

import SearchResultsPage from "@/views/SearchResultsPage.jsx";
import { searchListings } from "@/services/classifiedsApi.js";

export async function generateMetadata({ searchParams }) {
  const query = (await searchParams) || {};
  const q = query.q || "";

  return { title: q ? `Search results for "${q}"` : "Search results" };
}

export default async function Page({ searchParams }) {
  const query = (await searchParams) || {};
  const q = query.q || "";
  const cat = query.cat || "";
  const sub = query.sub || "";
  const page = parseInt(query.page) || 1;
  const data = await searchListings(q, cat, sub, page);

  return <SearchResultsPage {...data} />;
}
