"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { trackVisitor } from "@/lib/api";

export function VisitorTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;

    const storageKey = `nyxus_visited:${pathname}`;
    try {
      if (sessionStorage.getItem(storageKey)) return;
      sessionStorage.setItem(storageKey, "1");
    } catch {
      // sessionStorage may be unavailable in restricted contexts
    }

    const referrer = typeof document !== "undefined" ? document.referrer : "";
    trackVisitor(pathname, referrer).then((summary) => {
      if (summary && typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("portfolio-visitor-updated", { detail: summary })
        );
      }
    });
  }, [pathname]);

  return null;
}

