import Image from "next/image";
import Link from "next/link";
import { getImageUrl, type Project } from "@/lib/api";
import { PROJECT_LINES, shortTitle, firstSentence } from "@/lib/content";

export function BestProject({ projects }: { projects: Project[] }) {
  const p = projects.find((x) => x.featured === 1);
  if (!p) return null;
  const slug = p.slug ?? String(p.id);
  const lines = PROJECT_LINES[slug];
  const image = getImageUrl(p.image_url);

  return (
    <section id="best-project" className="wrap sec" aria-labelledby="best-title">
      <div className="sec-head">
        <h2 id="best-title" className="h2">Featured project</h2>
        <p className="label">{lines?.kind}</p>
      </div>
      <div className="well grid gap-6 p-4 min-[900px]:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] min-[900px]:p-6">
        {image && (
          <Link href={`/projects/${slug}`} className="screen block self-start">
            <Image src={image} alt={`${shortTitle(p.title)} screenshot`} fill sizes="(min-width: 900px) 760px, 100vw" className="object-contain" />
          </Link>
        )}
        <div>
          <h3 className="h1">{shortTitle(p.title)}</h3>
          <dl className="lines mt-4">
            <dt className="label">Problem</dt>
            <dd className="body">{lines?.problem ?? p.tagline}</dd>
            <dt className="label">Built</dt>
            <dd className="body">{lines?.built ?? firstSentence(p.description)}</dd>
            {lines?.figure && (
              <>
                <dt className="label">Figure</dt>
                <dd><span className="num">{lines.figure.value}</span><span className="label">{lines.figure.unit}</span></dd>
              </>
            )}
          </dl>
          <p className="label mt-3">{p.tech_stack.join(" / ")}</p>
          <div className="btns mt-5">
            <Link href={`/projects/${slug}`} className="btn btn-solid">Project notes</Link>
            {p.github_url && <a href={p.github_url} target="_blank" rel="noreferrer" className="btn">Source code</a>}
            {p.live_url && <a href={p.live_url} target="_blank" rel="noreferrer" className="btn btn-live">Open live site</a>}
          </div>
        </div>
      </div>
    </section>
  );
}
