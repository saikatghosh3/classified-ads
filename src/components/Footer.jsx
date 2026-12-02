import Link from "next/link";

const links = ["About", "Locations", "Terms of Use", "Privacy", "Help", "Contact", "Careers"];

const linkMap = {
  "About": "/about",
  "Locations": "/locations",
  "Help": "/help",
  "Terms of Use": "/terms",
  "Privacy": "/privacy",
  "Careers": "/careers",
  "Contact": "/contact",
};

const footerLocations = [
  "San Marcos",
  "Austin",
  "Killeen - Temple - Fort Hood",
  "Corpus Christi",
  "Laredo"
];

export default function Footer({ rss = false, showLocations = false }) {
  return (
    <footer className="mt-[30px] border-t border-[var(--border-footer)] pt-[6px] pb-[28px] text-[var(--text-footer)] text-[11px] max-[900px]:text-left max-[900px]:p-[20px_10px]">
      {showLocations && (
        <div className="border-b border-[var(--border-footer-light)] pb-[6px] mb-[9px] flex gap-[20px] max-[900px]:hidden">
          {footerLocations.map((loc) => (
            <Link
              key={loc}
              href={`/location/${loc.toLowerCase().replace(/ /g, '-').replace(/---/g, '-')}`}
              className="text-[var(--text-footer)] no-underline hover:underline hover:text-[var(--color-footer-link-hover)]"
            >
              {loc}
            </Link>
          ))}
        </div>
      )}
      <div className="flex justify-between items-center max-[900px]:hidden">
        <div>
          {links.map((link) => (
            <Link key={link} href={linkMap[link] || "#"} className="mr-[20px] font-medium no-underline hover:underline">{link}</Link>
          ))}
        </div>
        {rss ? <a href="#" className="before:content-['▧'] before:text-[var(--color-orange)] before:mr-[3px]">RSS for this page</a> : null}
      </div>
      <div className="hidden max-[900px]:flex flex-wrap gap-[15px] mb-3">
        <Link href="/locations" className="text-[var(--color-link)] no-underline text-[14px]">Locations</Link>
        <Link href="/about" className="text-[var(--color-link)] no-underline text-[14px]">More information</Link>
        <Link href="/terms" className="text-[var(--color-link)] no-underline text-[14px]">Terms of Use</Link>
        <Link href="/privacy" className="text-[var(--color-link)] no-underline text-[14px]">Privacy</Link>
      </div>
      <p className="!mt-2 !mb-0">© 2026 ClassifiedAds.com, Inc. All rights reserved.</p>
    </footer>
  );
}
