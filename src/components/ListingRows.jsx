import Link from "next/link";
import NoImage from "./NoImage.jsx";

export default function ListingRows({ listings, withImages = false }) {
  return (
    <div>
      {listings.map((listing) => (
        <article
          key={listing.id}
          className={`min-h-[63px] pt-[6px] pr-0 pb-[5px] pl-[7px] border-b border-[var(--border-primary)] text-[16px] dark:bg-[var(--bg-page-alt)] ${
            withImages ? "grid grid-cols-[1fr_72px] gap-[14px]" : ""
          }`}
        >
          <div>
            <Link href={`/ad/${listing.id}`} className="text-[16px]">{listing.title}</Link>
            <span className="text-[var(--text-page)]"> {listing.price}</span>
            <p className="mt-px mb-0 leading-[1.13]">{listing.summary}</p>
          </div>
          {withImages ? <NoImage /> : null}
        </article>
      ))}
    </div>
  );
}
