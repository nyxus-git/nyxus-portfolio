import type { Skill } from "@/lib/api";

// Taken from the projects and current role; the admin skill list has no generative AI entries.
const GEN_AI = ["RAG", "AI agents", "Tool calling", "Ollama", "Gemini API", "Groq API", "pgvector", "ChromaDB", "faster-whisper"];

export function Skills({ skills }: { skills: Skill[] }) {
  if (!skills.length) return null;
  const groups = Object.entries(
    skills.reduce<Record<string, Skill[]>>((all, s) => {
      (all[s.category] ??= []).push(s);
      return all;
    }, {}),
  );

  return (
    <section id="skills" className="band wrap sec">
      <div className="sec-head">
        <h2 className="h2">Skills</h2>
        <p className="label">Filled: the ones I rate highest.</p>
      </div>
      <div className="rows">
        <div className="grid gap-4 py-6 min-[900px]:grid-cols-[minmax(0,3fr)_minmax(0,9fr)]">
          <h3 className="h4">Generative AI</h3>
          <ul className="flex flex-wrap gap-2">
            {GEN_AI.map((name) => <li key={name} className="chip chip-strong">{name}</li>)}
          </ul>
        </div>
        {groups.map(([name, list]) => (
          <div key={name} className="grid gap-4 py-6 min-[900px]:grid-cols-[minmax(0,3fr)_minmax(0,9fr)]">
            <h3 className="h4">{name.charAt(0) + name.slice(1).toLowerCase()}</h3>
            <ul className="flex flex-wrap gap-2">
              {[...list].sort((a, b) => b.level - a.level).map((s) => (
                <li key={s.name} className={s.level >= 85 ? "chip chip-strong" : "chip"}>{s.name}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
