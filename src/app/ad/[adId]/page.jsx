export const dynamic = "force-dynamic";

import AdDetailsPage from "@/views/AdDetailsPage.jsx";
import { getAdById } from "@/services/classifiedsApi.js";

export async function generateMetadata({ params }) {
  const { adId } = await params;
  const ad = await getAdById(adId);

  return {
    title: ad?.title ?? "Ad",
    description: ad?.summary
  };
}

export default async function Page({ params }) {
  const { adId } = await params;
  const ad = await getAdById(adId);

  return <AdDetailsPage ad={ad} />;
}
