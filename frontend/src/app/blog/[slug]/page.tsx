"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getBlogBySlug, getImageUrl, type BlogPost } from "@/lib/api";
import { formatDate } from "@/lib/content";
import { PageShell, Notice } from "@/components/ui/PageShell";
import { Prose } from "@/components/ui/Prose";

export default function BlogPostPage() {
  const slug = useParams()?.slug as string;
  const [state, setState] = useState<{ post: BlogPost | null } | null>(null);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (!slug) {
      setState({ post: null });
      return;
    }
    getBlogBySlug(slug)
      .then((post) => setState({ post }))
      .catch(() => setState({ post: null }));
  }, [slug]);

  if (!state) return <Notice title="Loading article" />;
  const { post } = state;
  if (!post) return <Notice title="Article not found" />;
  const image = !imgError ? getImageUrl(post.featured_image) : null;
  const date = new Date(post.date);
  const tags = post.tags?.split(",").map((t) => t.trim()).filter(Boolean) ?? [];

  return (
    <PageShell back={["All articles", "/#blog"]}>
      <article className="mx-auto mt-8 max-w-[68ch]">
        <p className="label">{isNaN(date.getTime()) ? post.date : date.toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" }) || formatDate(post.date)} / {post.author}</p>
        <h1 className="h1 mt-2">{post.title}</h1>
        {tags.length > 0 && <p className="label mt-2">{tags.join(" / ")}</p>}
        {image && (
          <div className="relative mt-6 aspect-video overflow-hidden rounded-sm bg-border">
            <Image
              src={image}
              alt={post.title}
              fill
              sizes="(min-width: 800px) 700px, 100vw"
              className="object-cover"
              unoptimized
              onError={() => setImgError(true)}
            />
          </div>
        )}
        {post.excerpt && <p className="lead mt-6 border-b pb-6">{post.excerpt}</p>}
        <Prose text={post.content || "No content yet."} />
      </article>
    </PageShell>
  );
}
