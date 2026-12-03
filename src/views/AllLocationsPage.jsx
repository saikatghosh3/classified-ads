import Link from "next/link";
import { getLocationsData } from "../services/classifiedsApi.js";
import Footer from "../components/Footer.jsx";

const categoryCols = {
  "Popular US Cities": 3,
  "US States": 3,
  "Canadian Cities": 2,
  "Worldwide": 1,
};

function splitIntoColumns(arr, cols) {
  const perCol = Math.ceil(arr.length / cols);
  const result = [];
  for (let i = 0; i < cols; i++) {
    result.push(arr.slice(i * perCol, (i + 1) * perCol));
  }
  return result;
}

function LocationCategory({ category, locations, first = false }) {
  const cols = categoryCols[category] || 1;
  const columns = splitIntoColumns(locations, cols);
  return (
    <div className="flex-1">
      <h2 className={`text-[var(--color-heading)] text-[20px] font-normal mx-0 mb-[10px] max-[900px]:text-[17px] ${first ? "mt-0" : "mt-5"}`}>{category}</h2>
      <div className="flex gap-[30px] max-[900px]:flex-col max-[900px]:gap-[10px]">
        {columns.map((col, i) => (
          <ul key={i} className="list-none p-0 m-0 flex-1">
            {col.map((location) => (
              <li key={location.slug} className="p-[2px_0] text-[13px]">
                <Link href={`/location/${location.slug}`} className="no-underline hover:underline">{location.name}</Link>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

export default async function AllLocationsPage() {
  const locationsData = await getLocationsData();
  const all = locationsData.allLocations;

  return (
    <div className="w-[1140px] mx-auto pt-5 pb-[30px] max-[900px]:w-[calc(100%_-_20px)] max-[900px]:max-w-[760px] max-[900px]:overflow-x-hidden">
      <div className="flex gap-10 items-start max-[900px]:flex-col max-[900px]:gap-[10px]">
        <div className="flex-1 min-w-0">
          <LocationCategory category="US States" locations={all["US States"]} first />
          <div className="flex gap-[30px] max-[900px]:flex-col max-[900px]:gap-[10px]">
            <LocationCategory category="Canadian Cities" locations={all["Canadian Cities"]} />
            <LocationCategory category="Worldwide" locations={all["Worldwide"]} />
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <LocationCategory category="Popular US Cities" locations={all["Popular US Cities"]} first />
        </div>
      </div>

      <Footer />
    </div>
  );
}
