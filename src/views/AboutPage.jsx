"use client";

import Link from "next/link";
import Footer from "../components/Footer.jsx";

export default function AboutPage() {
  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">About ClassifiedAds.com</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2">
          <p className="leading-relaxed" style={{ color: "var(--text-page-secondary)" }}>
            ClassifiedAds.com is a free classified ads website for cars, jobs, real estate, and everything
            else. Find what you&rsquo;re looking for or create your own ad for free! Unlike many other
            classified ads websites, ClassifiedAds.com is 100% free to use. Free to post an ad, free to browse
            listings, free to contact sellers. We invest a great deal of time and effort in monitoring and
            filtering the content posted to the website, so you can be confident that you&rsquo;ll find only
            quality, relevant listings. Our goal at ClassifiedAds.com is to make it as easy as possible to buy
            or sell anything.
          </p>
        </div>

        <div className="space-y-6 ">
          <div className="p-3" style={{ backgroundColor: "var(--bg-page-tertiary)" }}>
            <h2 className="text-xl font-semibold mb-4">Recognition</h2>
            <ul className="list-disc pl-5 space-y-2" style={{ color: "var(--text-page)" }}>
              <li>
                <a
                  href="#"
                  onClick={(e) => e.preventDefault()}
                  className="underline"
                  style={{ color: "var(--color-link)" }}
                >
                  Top Startup in Seattle
                </a>
              </li>

              <li>
                <a
                  href="#"
                  onClick={(e) => e.preventDefault()}
                  className="underline"
                  style={{ color: "var(--color-link)" }}
                >
                  Inc. 5000 Fastest Growing Company
                </a>
              </li>

              <li>
                <a
                  href="#"
                  onClick={(e) => e.preventDefault()}
                  className="underline"
                  style={{ color: "var(--color-link)" }}
                >
                  Seattle Business Magazine Best 100 Companies
                </a>
              </li>
            </ul>
          </div>

          <div className="p-3" style={{ backgroundColor: "var(--bg-page-tertiary)" }}>
            <h2 className="text-xl font-semibold mb-4">We're Hiring!</h2>
            <p style={{ color: "var(--text-page-secondary)" }}>
              We're always on the lookout for talented passionate people to join our team. Check out our{" "}
              <Link href="/careers" className="underline hover:opacity-80" style={{ color: "var(--color-link)" }}>careers page</Link> for more info.
            </p>
          </div>

          <div className="p-3" style={{ backgroundColor: "var(--bg-page-tertiary)" }}>
            <h2 className="text-xl font-semibold mb-4">Follow Us</h2>
            <ul className="space-y-2" style={{ color: "var(--text-page-secondary)" }}>
              <li><a href="https://twitter.com/classifiedads" target="_blank" rel="noopener noreferrer" className="hover:opacity-80" style={{ color: "var(--color-link)" }}>Twitter</a></li>
              <li><a href="https://facebook.com/classifiedads" target="_blank" rel="noopener noreferrer" className="hover:opacity-80" style={{ color: "var(--color-link)" }}>Facebook</a></li>
            </ul>
          </div>

          <div className="p-3" style={{ backgroundColor: "var(--bg-page-tertiary)" }}>
            <h2 className="text-xl font-semibold mb-4">Contact Us</h2>
            <address className="not-italic leading-relaxed" style={{ color: "var(--text-page-secondary)" }}>
              ClassifiedAds.com, Inc.<br />
              500 East Pike St, Suite 200a<br />
              Seattle, WA 98102
            </address>
            <p className="mt-2">
              <a href="mailto:info@classifiedads.com" className="hover:underline" style={{ color: "var(--color-link)" }}>info@classifiedads.com</a>
            </p>
          </div>
        </div>
      </div>

      <Footer />
    </main>
  );
}
