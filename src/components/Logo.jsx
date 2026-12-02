import Link from "next/link";
import Image from "next/image";

export default function Logo({ compact = false }) {
  return (
    <Link
      href="/"
      className={`absolute top-1/2 left-0 -translate-y-1/2 inline-flex items-center h-[42px] no-underline ${
        compact ? "left-[165px] origin-top-left [transform:scale(0.56)]" : ""
      }`}
      aria-label="ClassifiedAds home"
    >
      <Image src="/logo.png" alt="ClassifiedAds.com" width={397} height={55} className="block h-[35px] w-auto" priority />
    </Link>
  );
}
