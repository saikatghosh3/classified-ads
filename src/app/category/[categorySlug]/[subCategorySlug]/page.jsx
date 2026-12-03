export const dynamic = "force-dynamic";

import ListingsPage from "@/views/ListingsPage.jsx";
import { getCategory, getListings } from "@/services/classifiedsApi.js";

export async function generateMetadata({ params }) {
  const { categorySlug, subCategorySlug } = await params;
  const category = await getCategory(categorySlug);
  const subcategories = Array.isArray(category.subcategories)
    ? category.subcategories
    : [];
  const subCategory = subcategories.find(
    (item) => item.slug === subCategorySlug
  );

  return {
    title: subCategory ? `${category.name} - ${subCategory.name}` : category.name
  };
}

export default async function Page({ params, searchParams }) {
  const { categorySlug, subCategorySlug } = await params;
  const query = (await searchParams) || {};
  const page = parseInt(query.page) || 1;
  const data = await getListings(categorySlug, subCategorySlug, page);

  return (
    <ListingsPage
      {...data}
      categorySlug={categorySlug}
      subCategorySlug={subCategorySlug}
    />
  );
}
