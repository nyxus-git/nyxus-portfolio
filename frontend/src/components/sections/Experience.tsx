import Link from "next/link";
import type { Experience as Job } from "@/lib/api";
import { formatDate, monthsBetween, duration } from "@/lib/content";

export function Experience({ experiences }: { experiences: Job[] }) {
  if (!experiences.length) return null;
  const systems = experiences.flatMap((e) => e.projects ?? []).filter((p) => p.is_published !== false).length;

  return (
    <section id="experience" className="wrap sec">
      <div className="sec-head">
        <h2 className="h2">Experience</h2>
        <p className="label">{experiences.length} roles, {systems} systems</p>
      </div>
      <ol className="rows">
        {experiences.map((e) => {
          const projects = (e.projects ?? []).filter((p) => p.is_published !== false);
          return (
            <li key={e.id} className="grid gap-x-8 gap-y-3 py-8 min-[900px]:grid-cols-[minmax(0,3fr)_minmax(0,7fr)_minmax(0,2fr)]">
              <div className="label">
                <p>{formatDate(e.start_date)} to {formatDate(e.end_date)}</p>
                <p>{e.role_type}</p>
                <p>{e.location}</p>
              </div>
              <div>
                <h3 className="h3">{e.job_title}</h3>
                <p className="small">
                  {e.company_url ? <a className="link" href={e.company_url} target="_blank" rel="noreferrer">{e.company_name}</a> : e.company_name}
                </p>
                <p className="body mt-3">{e.description}</p>
                {!!e.highlights?.length && (
                  <details className="mt-2">
                    <summary>{e.highlights.length} contributions</summary>
                    <ul className="rows">{e.highlights.map((h) => <li key={h} className="small py-2">{h}</li>)}</ul>
                  </details>
                )}
                {!!projects.length && (
                  <details>
                    <summary>{projects.length} systems delivered</summary>
                    <ul className="rows">
                      {projects.map((p) => {
                        const url = p.links?.[0]?.url ?? p.live_url;
                        return (
                          <li key={p.name} className="flex flex-wrap justify-between gap-x-4 py-2">
                            <span className="small">{p.name}<span className="label block">{p.category?.split("|")[0].trim() ?? p.tagline}</span></span>
                            {url && <a className="link small" href={url} target="_blank" rel="noreferrer">Open</a>}
                          </li>
                        );
                      })}
                    </ul>
                  </details>
                )}
                <p className="label mt-2">{e.skills?.join(" / ")}</p>
                <Link href={`/experience/${e.id}`} className="btn mt-4">Full role notes</Link>
              </div>
              <p className="min-[900px]:text-right">
                <span className="num">{duration(monthsBetween(e.start_date, e.end_date))}</span>
              </p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
