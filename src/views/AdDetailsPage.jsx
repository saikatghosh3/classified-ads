import Link from "next/link";
import Footer from "../components/Footer.jsx";
import { sanitizeHtml } from "../lib/sanitizeHtml.js";

const hasHtml =
  /<\s*(p|div|br|b|strong|i|em|u|font|span|ul|ol|li|a|h[1-6])\b[^>]*>/i;

const related = [
  "Trucking Business Loans Bad Credit",
  "Bad Credit Truck Financing",
  "Truck Loans for Bad Credit",
  "Credit Unions that Finance Semi Trucks",
  "Can i Buy a Dump Truck with Bad Credit"
];

const pageClass = "w-[915px] mx-auto pt-[14px] max-[900px]:w-[calc(100%_-_20px)] max-[900px]:max-w-[760px] max-[900px]:overflow-x-hidden max-[900px]:pt-[10px]";
const h1Class = "m-0 text-[var(--color-heading)] text-[20px] font-normal max-[900px]:text-[17px]";
const h2Class = "m-0 mb-[10px] text-[var(--color-orange)] text-[14px] font-normal";
const h3Class = "m-0 mb-[10px] text-[var(--color-orange)] text-[14px] font-normal";
const shareStyle = "w-[14px] h-[14px] inline-flex items-center justify-center text-[var(--text-header)] bg-[var(--color-share)] text-[10px] font-bold";
const nearbyLink = "no-underline text-[var(--color-link)] text-[14px] hover:underline";

export default function AdDetailsPage({ ad }) {
  if (!ad) {
    return (
      <main className={pageClass}>
        <h1 className={h1Class}>Ad not found</h1>
        <div className="border-t border-[var(--border-primary)] mt-[4px] mb-[10px]" />
        <p><Link href="/category/vehicles">Back to Vehicles</Link></p>
        <Footer />
      </main>
    );
  }

  return (
    <main className={pageClass}>
      <h1 className={h1Class}>{ad.title}</h1>
      <div className="border-t border-[var(--border-primary)] mt-[4px] mb-[10px]" />
      <div className="grid grid-cols-[276px_1fr] gap-[52px] max-[900px]:grid-cols-1">
        <aside className="max-[900px]:mb-[10px]">
          <h3 className={h3Class}>Share & Like</h3>
          <div className="flex items-center gap-[6px] h-[35px] max-[900px]:flex-wrap max-[900px]:h-auto">
            <span className={`${shareStyle} bg-[var(--color-share-gray)]`}>✉</span><span className={shareStyle}>f</span><span className={`${shareStyle} bg-[var(--color-share-twitter)]`}>t</span><span className={`${shareStyle} bg-[var(--color-share-green)]`}>↗</span><small>Share this</small>
          </div>
          <div className="mt-[46px]">
            <h3 className={h3Class}>Ad #{ad.id}</h3>
            <dl className="grid grid-cols-[75px_1fr] gap-y-[7px] text-[11px] text-right max-[900px]:grid-cols-[auto_1fr]">
              <dt>Created:</dt><dd className="m-0 text-[var(--text-page)]">{ad.created}</dd>
              <dt>Updated:</dt><dd className="m-0 text-[var(--text-page)]">{ad.updated}</dd>
              <dt>Expires:</dt><dd className="m-0 text-[var(--text-page)]">{ad.expires}</dd>
              <dt>Viewed:</dt><dd className="m-0 text-[var(--text-page)]">{ad.views} times</dd>
            </dl>
          </div>
          <section className="mt-[28px] text-[11px]">
            <h3 className={h3Class}>Avoid scams</h3>
            <p className="m-[0_0_8px] font-bold text-[var(--text-page)]">If the price seems too good to be true, it's likely a scam. Other signs of fraud: wire transfer, money orders, cashier checks, payment via gift cards, shipping, escrow, "transaction protection", "guarantee". Be safe by dealing locally.</p>
            <a href="#">Read more</a>
            <a href="#" className="last:float-right">Report this ad</a>
          </section>
          <section className="mt-[17px]">
            <h3 className="m-0 mb-[10px] text-[var(--text-page-muted)] text-[14px] font-normal">Related searches</h3>
            {related.map((item) => (
              <a key={item} href="#" className="h-[51px] p-[10px_11px] grid grid-cols-[23px_1fr_15px] items-center bg-[var(--bg-related)] text-[var(--text-header)] border-b-2 border-[var(--text-header)] no-underline text-[16px] max-[900px]:h-auto max-[900px]:p-[10px_11px] max-[900px]:text-[14px]"><span className="text-[25px]">⌕</span>{item}<b className="text-[35px] font-light">›</b></a>
            ))}
          </section>
        </aside>
        <section>
          <div className="relative min-h-[116px] max-[900px]:min-h-0">
            <h2 className={h2Class}>Overview</h2>
            <a className="absolute right-0 top-0 p-[5px_18px] bg-[var(--bg-contact-top)] text-[var(--text-header)] text-[12px] font-bold no-underline max-[900px]:relative max-[900px]:inline-block max-[900px]:mb-[10px]" href="#contact">Contact Seller</a>
            <dl className="grid grid-cols-[70px_255px_55px_1fr] gap-y-[10px] items-start text-[11px] max-[900px]:grid-cols-[auto_1fr]">
              {ad.phone && ad.phonePublic !== false ? <><dt className="text-right text-[var(--text-page-muted)]">Phone:</dt><dd className="m-[0_0_0_6px] text-[var(--text-page)]">{ad.phone}</dd></> : null}
              {ad.city ? <><dt className="text-right text-[var(--text-page-muted)]">City:</dt><dd className="m-[0_0_0_6px] text-[var(--text-page)]">{ad.city}</dd></> : null}
              <dt className="text-right text-[var(--text-page-muted)]">Zip:</dt><dd className="m-[0_0_0_6px] text-[var(--text-page)]">{ad.zip || "\u00a0"}</dd>
              <dt className="text-right text-[var(--text-page-muted)]">Price:</dt><dd className="m-[0_0_0_6px] text-[var(--text-page)]"><strong>{ad.price}</strong></dd>
              {ad.postedIn ? <><dt className="text-right text-[var(--text-page-muted)]">Posted in:</dt><dd className="m-[0_0_0_6px] text-[var(--text-page)]"><a href="#">{ad.postedIn}</a></dd></> : null}
            </dl>
          </div>
          {ad.image ? (
            <div className="mb-[16px]">
              <img
                src={ad.image}
                alt={ad.title}
                className="max-h-[380px] max-w-full object-contain border border-[var(--border-primary)]"
              />
            </div>
          ) : null}
          {ad.description ? (
            <article className="dark:bg-[var(--bg-page-alt)]">
              <h2 className="m-0 mb-[13px] text-[var(--color-orange)] text-[14px] font-normal">Description</h2>
              {hasHtml.test(ad.description) ? (
                <div
                  className="ad-description"
                  dangerouslySetInnerHTML={{ __html: sanitizeHtml(ad.description) }}
                />
              ) : (
                ad.description.split("\n").map((line, index) => (
                  <p key={`${line}-${index}`} className="m-[0_0_7px] text-[var(--text-page)] text-[16px] leading-[1.25] max-[900px]:text-[14px]">{line || "\u00a0"}</p>
                ))
              )}
            </article>
          ) : null}
          <section id="contact" className="mt-[42px]">
            <h2 className={h2Class}>Contact Seller</h2>
            <form className="p-[18px_22px_25px] border border-[var(--border-card)] shadow-[1px_2px_4px_rgba(0,0,0,0.2)] grid grid-cols-2 gap-[13px] max-[900px]:grid-cols-1 max-[900px]:p-[14px_16px_20px]">
              <label className="flex flex-col text-[var(--text-label)] text-[11px]">Your name<input className="border border-[var(--border-form)] h-[29px] bg-[var(--bg-input)] text-[var(--text-input)]" /></label>
              <label className="flex flex-col text-[var(--text-label)] text-[11px]">Your email<input className="border border-[var(--border-form)] h-[29px] bg-[var(--bg-input)] text-[var(--text-input)]" /></label>
              <label className="flex flex-col text-[var(--text-label)] text-[11px] col-span-2 max-[900px]:col-span-1">Message<textarea className="border border-[var(--border-form)] h-[79px] bg-[var(--bg-input)] text-[var(--text-input)]" /></label>
              <button type="submit" className="min-w-[105px] w-auto h-[27px] border-0 bg-[var(--color-orange)] text-[var(--text-header)] font-bold p-[0_16px]">Send Message</button>
            </form>
          </section>
        </section>
      </div>
      <Footer />
    </main>
  );
}
