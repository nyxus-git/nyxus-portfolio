"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { getImageUrl, type Project as Entry } from "@/lib/api";
import { PROJECT_LINES, shortTitle, firstSentence } from "@/lib/content";

// The one deliberate interaction on the site: pick a row, read it in the pane.
function Readout({ id, items }: { id: string; items: Entry[] }) {
  const [open, setOpen] = useState(0);
  const rows = useRef<(HTMLButtonElement | null)[]>([]);

  function onKeyDown(e: KeyboardEvent, i: number) {
    const last = items.length - 1;
    const next = { ArrowDown: Math.min(i + 1, last), ArrowUp: Math.max(i - 1, 0), Home: 0, End: last }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setOpen(next);
    rows.current[next]?.focus();
  }

  return (
    <div className="board" style={{ "--rows": items.length } as CSSProperties}>
      {items.map((p, i) => {
        const slug = p.slug ?? String(p.id);
        const lines = PROJECT_LINES[slug];
        const image = getImageUrl(p.image_url);
        return (
          <div key={p.id} className="board-item border-b min-[900px]:border-0">
            <h3>
              <button
                ref={(el) => { rows.current[i] = el; }}
                type="button"
                id={`${id}-row-${slug}`}
                className="readout-row"
                aria-expanded={open === i}
                aria-controls={`${id}-pane-${slug}`}
                onClick={() => setOpen(i)}
                onKeyDown={(e) => onKeyDown(e, i)}
              >
                <span className="label">{String(i + 1).padStart(2, "0")}</span>
                <span>
                  <span className="h3 block">{shortTitle(p.title)}</span>
                  <span className="label block">{lines?.kind ?? p.tech_stack.slice(0, 3).join(" / ")}</span>
                </span>
                {lines?.figure && (
                  <span className="text-right">
                    <span className="num">{lines.figure.value}</span>
                    <span className="label">{lines.figure.unit}</span>
                  </span>
                )}
              </button>
            </h3>
            <div id={`${id}-pane-${slug}`} role="region" aria-labelledby={`${id}-row-${slug}`} className="board-pane well p-4 min-[900px]:p-6" hidden={open !== i}>
              {image && (
                <div className="screen mb-5">
                  <Image src={image} alt={`${shortTitle(p.title)} screenshot`} fill sizes="(min-width: 900px) 640px, 100vw" className="object-contain" />
                </div>
              )}
              <dl className="lines">
                <dt className="label">Problem</dt>
                <dd className="body">{lines?.problem ?? p.tagline}</dd>
                <dt className="label">Built</dt>
                <dd className="body">{lines?.built ?? firstSentence(p.description)}</dd>
                <dt className="label">Stack</dt>
                <dd className="label">{p.tech_stack.join(" / ")}</dd>
              </dl>
              <div className="btns mt-4">
                <Link href={`/projects/${slug}`} className="btn">Project notes</Link>
                {p.github_url && <a href={p.github_url} target="_blank" rel="noreferrer" className="btn">Source code</a>}
                {p.live_url && <a href={p.live_url} target="_blank" rel="noreferrer" className="btn btn-live">Open live site</a>}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function Project({ projects }: { projects: Entry[] }) {
  const rest = projects.filter((p) => p.featured !== 1);
  // Entries with written lines are personal; others without a repository are company work.
  const isCompany = (p: Entry) => !PROJECT_LINES[p.slug ?? ""] && !p.github_url;
  const groups = [
    { id: "personal", title: "Personal projects", items: rest.filter((p) => !isCompany(p)) },
    { id: "company", title: "Company and production projects", items: rest.filter(isCompany) },
  ].filter((g) => g.items.length);
  if (!groups.length) return null;

  return (
    <section id="project" className="wrap sec space-y-16">
      {groups.map((g) => (
        <div key={g.id}>
          <div className="sec-head">
            <h2 className="h2">{g.title}</h2>
            <p className="label">{g.items.length} entries. Select a row, or use the arrow keys.</p>
          </div>
          <Readout id={g.id} items={g.items} />
        </div>
      ))}
    </section>
  );
}
