import type { ReactNode } from "react";

const inline = (text: string): ReactNode[] => {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code key={i} className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[0.9em]">
          {part.slice(1, -1)}
        </code>
      );
    }
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      return (
        <a key={i} href={linkMatch[2]} target="_blank" rel="noreferrer" className="underline hover:opacity-80">
          {linkMatch[1]}
        </a>
      );
    }
    return part;
  });
};

// Renders the markdown subset used by projects and articles.
export function Prose({ text }: { text: string }) {
  const out: ReactNode[] = [];
  let code: string[] | null = null;
  const lines = text.split("\n");
  lines.forEach((line, i) => {
    if (line.trim().startsWith("```")) {
      if (code) {
        out.push(
          <pre key={i} className="well mt-4 overflow-x-auto p-4 font-mono text-sm" tabIndex={0}>
            {code.join("\n")}
          </pre>
        );
        code = null;
      } else {
        code = [];
      }
    } else if (code) {
      code.push(line);
    } else if (/^##? /.test(line)) {
      out.push(<h2 key={i} className="h2 mt-8">{inline(line.replace(/^##? /, ""))}</h2>);
    } else if (line.startsWith("### ")) {
      out.push(<h3 key={i} className="h3 mt-6">{inline(line.slice(4))}</h3>);
    } else if (line.startsWith("- ")) {
      out.push(<p key={i} className="body mt-2 pl-4 -indent-4">• {inline(line.slice(2))}</p>);
    } else if (line.trim()) {
      out.push(<p key={i} className="body mt-4">{inline(line)}</p>);
    }
  });
  if (code) {
    out.push(
      <pre key="eof" className="well mt-4 overflow-x-auto p-4 font-mono text-sm" tabIndex={0}>
        {(code as string[]).join("\n")}
      </pre>
    );
  }
  return <div className="max-w-[68ch] break-words">{out}</div>;
}
