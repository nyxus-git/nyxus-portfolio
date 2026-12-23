"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getVisitorSummary, type VisitorSummary } from "@/lib/api";

const LINKS = [["Featured", "best-project"], ["About", "about"], ["Skills", "skills"], ["Projects", "project"], ["Experience", "experience"], ["Writing", "blog"], ["Contact", "contact"]];

export function Footer() {
  const [visitors, setVisitors] = useState<VisitorSummary | null>(null);

  useEffect(() => {
    getVisitorSummary().then((d) => d && setVisitors(d));
    const onUpdate = (e: Event) => {
      const detail = (e as CustomEvent<VisitorSummary>).detail;
      if (detail) setVisitors(detail);
    };
    window.addEventListener("portfolio-visitor-updated", onUpdate);
    return () => window.removeEventListener("portfolio-visitor-updated", onUpdate);
  }, []);

  return (
    <footer>
      <div className="band wrap border-t py-8">
        <nav aria-label="Footer" className="flex flex-wrap gap-x-5">
          {LINKS.map(([name, id]) => <Link key={id} href={`/#${id}`} className="small py-2">{name}</Link>)}
          <a href="https://github.com/nyxus-git" target="_blank" rel="noreferrer" className="small py-2">@nyxus-git</a>
        </nav>
        <p className="label mt-4 flex flex-wrap justify-between gap-2">
          <span>© {new Date().getFullYear()} Rohan Mane, Pune</span>
          {visitors && <span>{visitors.total_views.toLocaleString("en-US")} views / {visitors.unique_visitors.toLocaleString("en-US")} visitors</span>}
        </p>
      </div>
    </footer>
  );
}
