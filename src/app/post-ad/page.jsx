export const dynamic = "force-dynamic";

import PostAdPage from "@/views/PostAdPage.jsx";
import { getCategories } from "@/services/classifiedsApi.js";

export const metadata = {
  title: "Post an Ad"
};

export default async function Page({ searchParams }) {
  const params = (await searchParams) || {};
  const categories = await getCategories();

  return (
    <PostAdPage city={params.city} state={params.state} categories={categories} />
  );
}
