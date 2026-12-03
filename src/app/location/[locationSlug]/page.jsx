export const dynamic = "force-dynamic";

import LocationListingsPage from "@/views/LocationListingsPage.jsx";
import {
  getListingsByLocation,
  getLocationName,
  getNearbyLocations
} from "@/services/classifiedsApi.js";

export async function generateMetadata({ params }) {
  const { locationSlug } = await params;

  return { title: await getLocationName(locationSlug) };
}

export default async function Page({ params, searchParams }) {
  const { locationSlug } = await params;
  const query = (await searchParams) || {};
  const page = parseInt(query.page) || 1;
  const listingsData = await getListingsByLocation(locationSlug, page);
  const nearbyLocations = await getNearbyLocations(locationSlug);

  return (
    <LocationListingsPage {...listingsData} nearbyLocations={nearbyLocations} />
  );
}
