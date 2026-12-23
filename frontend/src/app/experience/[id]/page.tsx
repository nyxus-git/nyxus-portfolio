"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getExperience, getExperiences, type CompanyProject, type Experience } from "@/lib/api";
import { clean, formatDate, monthsBetween } from "@/lib/content";
import { PageShell, Notice, Pager } from "@/components/ui/PageShell";

function System({ project: p }: { project: CompanyProject }) {
  const links = p.links?.length
    ? [...p.links].sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0))
    : [
        ...(p.live_url ? [{ label: "Live application", url: p.live_url }] : []),
        ...(p.github_url ? [{ label: "View code", url: p.github_url }] : []),
      ];
  const responsibilities = p.responsibilities?.length ? p.responsibilities : null;
  const points = responsibilities ?? p.impact ?? [];
  const list = (items: string[]) => <ul className="rows">{items.map((t) => <li key={t} className="small py-2">{t}</li>)}</ul>;

  return (
    <li className="grid gap-4 py-8 min-[900px]:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
      <div>
        <h3 className="h3">{p.name}</h3>
        <p className="label">{p.role}</p>
        <p className="small mt-2">{p.tagline}</p>
        <p className="label mt-2">{p.category?.split("|").map((c) => c.trim()).join(" / ")}</p>
        <div className="btns mt-3">
          {links.map((l) => <a key={l.url} className="btn" href={l.url} target="_blank" rel="noreferrer">{l.label}</a>)}
        </div>
      </div>
      <div>
        <p className="body">{p.description}</p>
        {points.length > 0 && (
          <>
            <h4 className="label mt-4 border-b pb-1">{responsibilities ? "Responsibilities" : "Contributions"}</h4>
            {list(points.slice(0, 4))}
            {points.length > 4 && <details><summary>{points.length - 4} more</summary>{list(points.slice(4))}</details>}
          </>
        )}
        <p className="label mt-3">{p.tech_stack?.join(" / ")}</p>
      </div>
    </li>
  );
}

export default function ExperiencePage() {
  const id = useParams()?.id as string;
  const [state, setState] = useState<{ job: Experience | null; all: Experience[] } | null>(null);

  useEffect(() => {
    setState(null);
    Promise.all([getExperience(id), getExperiences()]).then(([job, all]) => setState({ job: clean(job), all: clean(all) }));
  }, [id]);

  if (!state) return <Notice title="Loading role" />;
  const { job, all } = state;
  if (!job) return <Notice title="Role not found" />;

  const systems = (job.projects ?? []).filter((p) => p.is_published !== false);
  const at = all.findIndex((e) => String(e.id) === String(id));
  const link = (e?: Experience): [string, string] | null => (e ? [e.company_name.split(",")[0], `/experience/${e.id}`] : null);

  return (
    <PageShell back={["All experience", "/#experience"]}>
      <header className="mt-8 flex flex-wrap items-start justify-between gap-6">
        <div>
          <p className="label">{[job.role_type, job.location].filter(Boolean).join(" / ")}</p>
          <h1 className="h1 mt-1">{job.job_title}</h1>
          <p className="lead mt-2">
            {job.company_url ? <a className="link" href={job.company_url} target="_blank" rel="noreferrer">{job.company_name}</a> : job.company_name}
          </p>
          <p className="label mt-2">
            {formatDate(job.start_date)} to {formatDate(job.end_date)}
            {(!job.end_date || job.end_date.toLowerCase() === "present") && <span className="status"> / Current role</span>}
          </p>
        </div>
        <p className="flex gap-8 text-right">
          <span><span className="num">{monthsBetween(job.start_date, job.end_date)}</span><span className="label">months</span></span>
          <span><span className="num">{systems.length}</span><span className="label">systems</span></span>
        </p>
      </header>

      <div className="mt-10 grid gap-10 min-[900px]:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
        <div>
          <p className="body">{job.description}</p>
          {!!job.highlights?.length && (
            <>
              <h2 className="h3 mt-8 border-b-2 border-foreground pb-2">What I did</h2>
              <ul className="rows">{job.highlights.map((h) => <li key={h} className="body py-3">{h}</li>)}</ul>
            </>
          )}
        </div>
        {!!job.skills?.length && (
          <aside className="well self-start p-4">
            <h2 className="label">Technologies</h2>
            <p className="small mt-2">{job.skills.join(", ")}</p>
          </aside>
        )}
      </div>

      {systems.length > 0 && (
        <section className="mt-16">
          <div className="sec-head"><h2 className="h2">Systems delivered</h2></div>
          <ul className="rows">{systems.map((p) => <System key={p.name} project={p} />)}</ul>
        </section>
      )}

      <Pager prev={link(all[at - 1])} next={at >= 0 ? link(all[at + 1]) : null} />
    </PageShell>
  );
}
