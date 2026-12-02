import Link from "next/link";
import Footer from "../components/Footer.jsx";
import CategoryBlock from "../components/CategoryBlock.jsx";
import { getCategories } from "../services/classifiedsApi.js";

export default async function HomePage() {
  const categories = await getCategories();

  return (
    <main className="pt-3 w-[1140px] mx-auto max-[900px]:w-[calc(100%_-_20px)] max-[900px]:max-w-[760px] max-[900px]:overflow-x-hidden">
      <div className="grid grid-cols-[225px_230px_250px_270px] justify-between items-start max-[900px]:flex max-[900px]:flex-wrap max-[900px]:justify-center max-[900px]:gap-y-[35px] max-[900px]:gap-x-[5px] max-[900px]:p-[20px_0]">
        <div className="max-[900px]:contents">
          {categories.slice(0, 2).map((category) => <CategoryBlock key={category.slug} category={category} />)}
        </div>
        <div className="max-[900px]:contents">
          {categories.slice(2, 5).map((category) => <CategoryBlock key={category.slug} category={category} />)}
        </div>
        <div className="max-[900px]:contents">
          {categories.slice(5, 7).map((category) => <CategoryBlock key={category.slug} category={category} />)}
        </div>
        <div className="max-[900px]:contents">
          {categories.slice(7).map((category) => <CategoryBlock key={category.slug} category={category} />)}
        </div>
      </div>
      <div className="hidden max-[900px]:block text-center mt-5">
        <Link href="/choose-city" className="inline-block bg-[var(--bg-header)] text-[var(--text-header)] p-[5px_12px] no-underline text-[16px]">
          Post your ad, free!
        </Link>
      </div>
      <Footer showLocations />
    </main>
  );
}
