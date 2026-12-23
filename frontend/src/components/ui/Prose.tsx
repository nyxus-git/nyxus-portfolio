import type { ReactNode } from "react";

const inline = (text: string) =>
  text.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));

// Renders the small markdown subset used by projects and articles.
export function Prose({ text }: { text: string }) {
  const out: ReactNode[] = [];
  let code: string[] | null = null;
  text.split("\n").forEach((line, i) => {
    if (line.startsWith("```")) {
      if (code) out.push(<pre key={i} className="well mt-4 overflow-x-auto p-4 font-mono text-sm" tabIndex={0}>{code.join("\n")}</pre>);
      code = code ? null : [];
    } else if (code) code.push(line);
    else if (/^##? /.test(line)) out.push(<h2 key={i} className="h2 mt-8">{inline(line.replace(/^##? /, ""))}</h2>);
    else if (line.startsWith("### ")) out.push(<h2 key={i} className="h3 mt-6">{inline(line.slice(4))}</h2>);
    else if (line.startsWith("- ")) out.push(<p key={i} className="body mt-2 pl-4 -indent-4">• {inline(line.slice(2))}</p>);
    else if (line.trim()) out.push(<p key={i} className="body mt-4">{inline(line)}</p>);
  });
  return <div className="max-w-[68ch] break-words">{out}</div>;
}
