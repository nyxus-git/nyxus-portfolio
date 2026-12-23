import type { Certification as Cert } from "@/lib/api";
import { formatDate, liveUrl } from "@/lib/content";

export function Certification({ certifications }: { certifications: Cert[] }) {
  if (!certifications.length) return null;
  return (
    <section id="certifications" className="wrap sec">
      <div className="split">
        <h2 className="h2">Certifications</h2>
        <ul className="rows">
          {certifications.map((c) => {
            const url = liveUrl(c.credential_url);
            return (
              <li key={c.id} className="grid gap-x-6 py-4 sm:grid-cols-[180px_minmax(0,1fr)_auto]">
                <p className="label">{c.issue_date && formatDate(c.issue_date)}</p>
                <div>
                  <h3 className="h4">{c.name}</h3>
                  <p className="small">{c.issuing_organization}</p>
                  <p className="label">{c.skills?.join(" / ")}</p>
                  {url && c.credential_id && <p className="label">ID {c.credential_id}</p>}
                </div>
                {url && <a className="link small" href={url} target="_blank" rel="noreferrer">Verify</a>}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
