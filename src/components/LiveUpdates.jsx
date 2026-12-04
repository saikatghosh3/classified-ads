"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";

const REFRESH_DELAY_MS = 250;

export default function LiveUpdates() {
  const router = useRouter();
  const pathname = usePathname();
  const versionRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    if (pathname?.startsWith("/admin")) return undefined;

    let source;
    let closed = false;

    const connect = () => {
      if (closed) return;
      source = new EventSource("/api/live");

      source.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          const nextVersion = Number(data?.version);
          if (!Number.isFinite(nextVersion)) return;

          if (versionRef.current === null) {
            versionRef.current = nextVersion;
            return;
          }

          if (nextVersion <= versionRef.current) return;
          versionRef.current = nextVersion;

          clearTimeout(timerRef.current);
          timerRef.current = setTimeout(() => {
            router.refresh();
          }, REFRESH_DELAY_MS);
        } catch {
          // ignore malformed event
        }
      };

      source.onerror = () => {
        source.close();
        if (!closed) {
          setTimeout(connect, 3000);
        }
      };
    };

    connect();

    return () => {
      closed = true;
      clearTimeout(timerRef.current);
      if (source) source.close();
    };
  }, [pathname, router]);

  return null;
}
