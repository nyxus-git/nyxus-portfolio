"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { getImageUrl, type BlogPost } from "@/lib/api";
import { formatDate } from "@/lib/content";

export function Blog({ blogs }: { blogs: BlogPost[] }) {
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});
  const published = blogs.filter((b) => b.published !== 0);
  if (!published.length) return null;
  return (
    <section id="blog" className="wrap sec">
      <div className="sec-head">
        <h2 className="h2">Writing</h2>
        <p className="label">{published.length} {published.length === 1 ? "article" : "articles"}</p>
      </div>
      <ul className="rows">
        {published.map((b) => {
          const image = !failedImages[b.id] ? getImageUrl(b.featured_image) : null;
          const primaryTag = b.tags?.split(",").map((t) => t.trim()).filter(Boolean)[0];
          return (
            <li key={b.id}>
              <Link href={`/blog/${b.slug}`} className="grid items-start gap-4 py-5 hover:bg-secondary sm:grid-cols-[160px_minmax(0,1fr)_200px]">
                <span className="relative flex aspect-video w-full max-w-40 items-center justify-center overflow-hidden rounded-sm bg-border text-[11px] font-mono text-gray-500">
                  {image ? (
                    <Image
                      src={image}
                      alt={b.title}
                      fill
                      sizes="160px"
                      className="object-cover"
                      unoptimized
                      onError={() => setFailedImages((prev) => ({ ...prev, [b.id]: true }))}
                    />
                  ) : (
                    <span>Article</span>
                  )}
                </span>
                <span>
                  <span className="h3 block">{b.title}</span>
                  {b.excerpt && <span className="small mt-1 block">{b.excerpt}</span>}
                </span>
                <span className="label sm:text-right">
                  <span className="block">{formatDate(b.date)}</span>
                  {b.author && <span className="block">{b.author}</span>}
                  {primaryTag && <span className="block">{primaryTag}</span>}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
