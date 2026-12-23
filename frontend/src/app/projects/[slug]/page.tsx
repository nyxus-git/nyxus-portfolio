"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { getProject, getProjects, getImageUrl, type Project } from "@/lib/api";
import { presentProject } from "@/lib/site";
import { PROJECT_LINES, shortTitle } from "@/lib/content";
import { PageShell, Notice, Pager } from "@/components/ui/PageShell";
import { Prose } from "@/components/ui/Prose";

function Gallery({ images, name }: { images: string[]; name: string }) {
  const [at, setAt] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const step = (d: number) => setAt((n) => (n + d + images.length) % images.length);
  const alt = `${name} screenshot ${at + 1} of ${images.length}`;

  return (
    <section aria-label="Screenshots" className="mt-8">
      <div className="screen">
        <Image src={images[at]} alt={alt} fill sizes="(min-width: 1280px) 1184px, 100vw" className="object-contain" priority />
      </div>
      <div className="btns mt-3 items-center">
        {images.length > 1 && (
          <>
            <button type="button" className="btn" onClick={() => step(-1)}>Previous</button>
            <button type="button" className="btn" onClick={() => step(1)}>Next</button>
          </>
        )}
        <button type="button" className="btn" onClick={() => dialog.current?.showModal()}>Fullscreen</button>
        <span className="label">{at + 1} of {images.length}</span>
      </div>
      {images.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto p-1">
          {images.map((src, i) => (
            <button key={src} type="button" aria-label={`Show screenshot ${i + 1}`} aria-pressed={at === i} onClick={() => setAt(i)} className="screen w-28 shrink-0 cursor-pointer border-2 border-transparent aria-pressed:border-foreground">
              <Image src={src} alt="" fill sizes="112px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
      <dialog ref={dialog} aria-label={alt} className="m-auto h-[92vh] w-[96vw] max-w-none bg-background p-3 backdrop:bg-black/80">
        <form method="dialog" className="mb-2 text-right"><button className="btn">Close</button></form>
        <div className="relative h-[calc(100%-56px)]">
          <Image src={images[at]} alt={alt} fill sizes="96vw" className="object-contain" />
        </div>
      </dialog>
    </section>
  );
}

export default function ProjectPage() {
  const slug = useParams()?.slug as string;
  const [state, setState] = useState<{ project: Project | null; all: Project[] } | null>(null);

  useEffect(() => {
    setState(null);
    Promise.all([getProject(slug), getProjects()]).then(([p, all]) =>
      setState({ project: p && presentProject(p), all: all.filter((x) => x.is_visible !== 0).map(presentProject) }),
    );
  }, [slug]);

  if (!state) return <Notice title="Loading project" />;
  const { project: p, all } = state;
  if (!p) return <Notice title="Project not found" />;

  const lines = PROJECT_LINES[p.slug ?? ""];
  const images = [...new Set([p.image_url, ...(p.screenshots ?? [])].map((u) => getImageUrl(u)).filter((u): u is string => Boolean(u)))];
  const at = all.findIndex((x) => x.id === p.id);
  const link = (x?: Project): [string, string] | null => (x ? [shortTitle(x.title), `/projects/${x.slug || x.id}`] : null);

  return (
    <PageShell back={["All projects", "/#project"]}>
      <header className="mt-8">
        <p className="label">{p.featured === 1 ? "Featured project" : lines?.kind ?? "Project"}</p>
        <h1 className="h1 mt-1">{p.title}</h1>
        <p className="lead mt-3 max-w-[60ch]">{p.tagline}</p>
        <div className="btns mt-5">
          {p.live_url && <a href={p.live_url} target="_blank" rel="noreferrer" className="btn btn-live">Open live site</a>}
          {p.github_url && <a href={p.github_url} target="_blank" rel="noreferrer" className="btn">Source code</a>}
        </div>
      </header>

      {images.length > 0 && <Gallery key={p.id} images={images} name={shortTitle(p.title)} />}

      <div className="mt-12 grid gap-10 min-[900px]:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
        <div>
          <Prose text={p.long_description || p.description} />
          {!!p.features?.length && (
            <>
              <h2 className="h2 mt-12 border-b-2 border-foreground pb-2">Features</h2>
              <ul className="rows">{p.features.map((f) => <li key={f} className="body py-3">{f}</li>)}</ul>
            </>
          )}
          {p.architecture && (
            <>
              <h2 className="h2 mt-12 border-b-2 border-foreground pb-2">How it is put together</h2>
              <Prose text={p.architecture} />
            </>
          )}
        </div>
        <aside className="well self-start p-4" aria-label="Specification">
          <dl className="lines">
            {lines && (<><dt className="label">Problem</dt><dd className="small">{lines.problem}</dd></>)}
            {lines?.figure && (<><dt className="label">Figure</dt><dd><span className="num">{lines.figure.value}</span><span className="label">{lines.figure.unit}</span></dd></>)}
            <dt className="label">Stack</dt>
            <dd className="small">{p.tech_stack.join(", ")}</dd>
            {p.github_url && (<><dt className="label">Code</dt><dd className="small break-all"><a className="link" href={p.github_url}>{p.github_url.replace("https://github.com/", "")}</a></dd></>)}
            {p.live_url && (<><dt className="label">Live</dt><dd className="small break-all"><a className="link" href={p.live_url}>{p.live_url.replace("https://", "")}</a></dd></>)}
          </dl>
        </aside>
      </div>

      <Pager prev={link(all[at - 1])} next={at >= 0 ? link(all[at + 1]) : null} />
    </PageShell>
  );
}
