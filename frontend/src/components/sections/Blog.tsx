import Image from "next/image";
import Link from "next/link";
import { getImageUrl, type BlogPost } from "@/lib/api";
import { formatDate } from "@/lib/content";

export function Blog({ blogs }: { blogs: BlogPost[] }) {
  if (!blogs.length) return null;
  return (
    <section id="blog" className="wrap sec">
      <div className="sec-head">
        <h2 className="h2">Writing</h2>
        <p className="label">{blogs.length} articles</p>
      </div>
      <ul className="rows">
        {blogs.map((b) => {
          const image = getImageUrl(b.featured_image);
          return (
            <li key={b.id}>
              <Link href={`/blog/${b.slug}`} className="grid items-start gap-4 py-5 hover:bg-secondary sm:grid-cols-[160px_minmax(0,1fr)_200px]">
                <span className="relative block aspect-video w-full max-w-40 overflow-hidden rounded-sm bg-border">
                  {image && <Image src={image} alt="" fill sizes="160px" className="object-cover grayscale" unoptimized />}
                </span>
                <span>
                  <span className="h3 block">{b.title}</span>
                  <span className="small mt-1 block">{b.excerpt}</span>
                </span>
                <span className="label sm:text-right">
                  <span className="block">{formatDate(b.date)}</span>
                  <span className="block">{b.author}</span>
                  <span className="block">{b.tags?.split(",")[0]}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
