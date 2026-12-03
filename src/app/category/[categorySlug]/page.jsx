export const dynamic = "force-dynamic";

import ListingsPage from "@/views/ListingsPage.jsx";
import { getCategory, getListings } from "@/services/classifiedsApi.js";

export async function generateMetadata({ params }) {
  const { categorySlug } = await params;
  const category = await getCategory(categorySlug);

  return { title: category.name };
}

export default async function Page({ params, searchParams }) {
  const { categorySlug } = await params;
  const query = (await searchParams) || {};
  const page = parseInt(query.page) || 1;
  const data = await getListings(categorySlug, undefined, page);

  return (
    <ListingsPage
      {...data}
      categorySlug={categorySlug}
      subCategorySlug={undefined}
    />
  );
}
