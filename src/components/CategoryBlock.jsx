import Link from "next/link";
import CategoryIcon from "./CategoryIcon.jsx";

const mobileOrder = {
  jobs: "max-[900px]:order-1",
  vehicles: "max-[900px]:order-2",
  community: "max-[900px]:order-3",
  services: "max-[900px]:order-4",
  pets: "max-[900px]:order-5",
  "items-for-sale": "max-[900px]:order-6",
  "real-estate": "max-[900px]:order-7",
  "for-rent": "max-[900px]:order-8"
};

export default function CategoryBlock({ category, compact = false }) {
  if (!category) {
    return null;
  }

  const subcategories = Array.isArray(category.subcategories) ? category.subcategories : [];

  const blockClasses = compact
    ? "border border-[var(--border-section)] p-[8px_7px_7px] mb-[7px]"
    : `mb-3 max-[900px]:w-[31%] max-[900px]:flex max-[900px]:flex-col max-[900px]:items-center max-[900px]:m-0 ${mobileOrder[category.slug] ?? ""}`;

  const headingClasses = compact
    ? "flex items-start gap-3 mb-[3px] max-[900px]:hidden"
    : "flex items-center gap-2 mb-[3px] max-[900px]:hidden";

  const h2Classes = compact
    ? "m-0 text-[13px] font-bold text-[var(--color-accent)] mt-[3px] no-underline hover:underline cursor-pointer"
    : "m-0 text-[var(--color-heading)] text-[20px] font-medium no-underline hover:underline cursor-pointer";

  const linksClasses = compact
    ? "mt-[-25px] ml-[55px] pl-0 block text-[14px] leading-[1.5] max-[900px]:mt-[5px] max-[900px]:ml-0 max-[900px]:hidden"
    : "pl-[11px] flex flex-col gap-[2px] text-[13px] max-[900px]:hidden";

  return (
    <section className={`category-block category-${category.slug} ${blockClasses}`}>
      {!compact && (
        <Link href={`/category/${category.slug}`} className="hidden max-[900px]:flex flex-col items-center no-underline">
          <div className="flex flex-col items-center gap-2 mb-0">
            <CategoryIcon icon={category.icon} color={category.color} home />
            <h2 className={`${h2Classes} max-[900px]:text-[16px] max-[900px]:text-center`}>{category.name}</h2>
          </div>
        </Link>
      )}
      <div className={headingClasses}>
        <CategoryIcon icon={category.icon} color={category.color} compact={compact} home={!compact} />
        <h2 className={h2Classes}>{category.name}{compact ? " Categories" : ""}</h2>
      </div>
      <div className={linksClasses}>
        {subcategories.filter((item) => item.name !== "All Vehicles").map((item) => (
          <Link key={item.slug} href={`/category/${category.slug}/${item.slug}`} className={`text-[var(--color-category-link)] no-underline hover:underline ${compact ? "inline-block mr-[20px]" : ""}`}>{item.name}</Link>
        ))}
      </div>
    </section>
  );
}
