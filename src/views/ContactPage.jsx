"use client";

import Link from "next/link";
import Footer from "../components/Footer.jsx";

export default function ContactPage() {
  return (
    <main className="w-[1140px] mx-auto py-6 max-[900px]:w-[calc(100%_-_20px)] max-[900px]:max-w-[760px] max-[900px]:overflow-x-hidden">
      <h1 className="text-2xl font-normal mb-4">Contact Us</h1>

      <p className="mb-2">
        Please check <Link href="/help" className="underline text-[var(--color-link)]">Help for Common Questions</Link> first.
      </p>

      <p className="mb-6">
        To post an ad <Link href="/choose-city" className="underline text-[var(--color-link)]">click here</Link>.
      </p>

      <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label htmlFor="subject" className="block text-sm font-semibold mb-1">Choose a subject</label>
          <select
            id="subject"
            name="subject"
            className="w-full max-w-[200px] px-2 py-1 text-sm border border-[var(--border-medium)] bg-[var(--bg-input)] text-[var(--text-input)]"
          >
            <option value="">-- Select --</option>
            <option value="password-help">Password Help</option>
            <option value="scam-or-fraud">Scam or Fraud</option>
            <option value="your-listings">Your Listings</option>
            <option value="law-enforcement">Law Enforcement</option>
            <option value="partnership-inquiries">Partnership Inquiries</option>
            <option value="delete-my-information">Delete My Information</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-semibold mb-1">Your email</label>
          <input
            type="email"
            id="email"
            name="email"
            className="w-full max-w-[300px] px-2 py-1 text-sm border border-[var(--border-medium)] bg-[var(--bg-input)] text-[var(--text-input)]"
          />
        </div>

        <div>
          <label htmlFor="message" className="block text-sm font-semibold mb-1">Your message</label>
          <textarea
            id="message"
            name="message"
            rows="6"
            className="w-full max-w-[400px] px-2 py-1 text-sm border border-[var(--border-medium)] bg-[var(--bg-input)] text-[var(--text-input)]"
          />
        </div>

        <button
          type="submit"
          className="px-5 py-1.5 text-sm rounded-sm bg-[var(--color-orange)] text-[var(--text-header)] hover:bg-[var(--color-orange-hover)]"
        >
          Contact Us
        </button>
      </form>

      <Footer />
    </main>
  );
}
