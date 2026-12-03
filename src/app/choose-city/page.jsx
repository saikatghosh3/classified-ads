export const dynamic = "force-dynamic";

import ChooseCityPage from "@/views/ChooseCityPage.jsx";
import { getLocationsData } from "@/services/classifiedsApi.js";

export const metadata = {
  title: "Choose Your City"
};

export default async function Page() {
  const locationsData = await getLocationsData();

  return <ChooseCityPage locationsData={locationsData} />;
}
