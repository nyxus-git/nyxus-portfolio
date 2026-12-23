"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Navbar } from "@/components/sections/Navbar";
import { Footer } from "@/components/sections/Footer";

function Share() {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="btn"
      onClick={() => {
        navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}
    >
      <span aria-live="polite">{copied ? "Link copied" : "Share"}</span>
    </button>
  );
}

export function PageShell({ back, children }: { back: [string, string]; children: ReactNode }) {
  return (
    <>
      <Navbar />
      <main className="wrap pt-24 pb-12">
        <div className="flex flex-wrap justify-between gap-2 border-b pb-4">
          <Link href={back[1]} className="btn">{back[0]}</Link>
          <Share />
        </div>
        {children}
      </main>
      <Footer />
    </>
  );
}

export function Notice({ title }: { title: string }) {
  return (
    <main className="wrap py-24">
      <h1 className="h2" role="status">{title}</h1>
      <Link href="/" className="btn mt-6">Back to home</Link>
    </main>
  );
}

export function Pager({ prev, next }: { prev: [string, string] | null; next: [string, string] | null }) {
  return (
    <nav aria-label="More entries" className="mt-16 flex flex-wrap justify-between gap-4 border-t-2 border-foreground pt-4">
      {prev ? <Link href={prev[1]} className="btn">Previous: {prev[0]}</Link> : <span />}
      {next && <Link href={next[1]} className="btn">Next: {next[0]}</Link>}
    </nav>
  );
}
