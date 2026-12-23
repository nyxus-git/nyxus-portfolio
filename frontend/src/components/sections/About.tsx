import { type About as Profile } from "@/lib/api";
import { realEmail } from "@/lib/content";

const FOCUS = ["RAG and document search", "AI agents and tool calling", "LLM features in products", "Python backends"];

export function About({ about }: { about: Profile | null }) {
  if (!about) return null;
  const email = realEmail(about.email);

  return (
    <section id="about" className="wrap sec">
      <div className="split">
        <h2 className="h2">About</h2>
        <div className="max-w-3xl">
          <div>
            <p className="lead">{about.bio}</p>
            {about.bio2 && <p className="body mt-4">{about.bio2}</p>}
            <dl className="lines mt-6">
              <dt className="label">Focus</dt>
              <dd className="small">{FOCUS.join(", ")}</dd>
              <dt className="label">Based in</dt>
              <dd className="small">{about.location}</dd>
              <dt className="label">Before</dt>
              <dd className="small">Research intern at DIAT, DRDO</dd>
              {email && (
                <>
                  <dt className="label">Email</dt>
                  <dd className="small"><a className="link" href={`mailto:${email}`}>{email}</a></dd>
                </>
              )}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
