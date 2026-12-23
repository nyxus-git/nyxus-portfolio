"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getAbout } from "@/lib/api";

const LINKS = [
  ["Home", "home"], ["Work", "best-project"], ["About", "about"], ["Skills", "skills"],
  ["Experience", "experience"], ["Blog", "blog"], ["Contact", "contact"],
];
const PATHS: Record<string, string> = { "/projects": "best-project", "/experience": "experience", "/blog": "blog" };

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [section, setSection] = useState("home");
  const [resume, setResume] = useState<string | null>(null);

  useEffect(() => {
    getAbout().then((a) => setResume(a?.resume_url ?? null));
  }, []);

  useEffect(() => {
    if (pathname !== "/") return;
    const onScroll = () => {
      const passed = LINKS.filter(([, id]) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < 160);
      setSection(passed.at(-1)?.[1] ?? "home");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  const current = pathname === "/" ? section : PATHS[`/${pathname?.split("/")[1]}`];

  const items = LINKS.map(([name, id]) => (
    <li key={id}>
      <Link
        href={`/#${id}`}
        onClick={() => setOpen(false)}
        aria-current={current === id ? "location" : undefined}
        className="flex min-h-11 items-center border-b-2 border-transparent px-1 text-sm aria-[current]:border-foreground aria-[current]:font-semibold"
      >
        {name}
      </Link>
    </li>
  ));

  return (
    <nav aria-label="Main" className="sticky top-0 z-40 border-b bg-background">
      <div className="wrap flex min-h-14 items-center justify-between gap-4">
        <Link href="/#home" className="h4">Rohan Mane</Link>
        <ul className="hidden gap-5 md:flex">{items}</ul>
        <div className="flex gap-2">
          {resume && <a href={resume} target="_blank" rel="noreferrer" className="btn">Resume</a>}
          <button type="button" className="btn md:hidden" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>
      {open && <ul id="menu" className="wrap rows pb-3 md:hidden">{items}</ul>}
    </nav>
  );
}
