// Display rules for database text. Nothing here writes to the database.

// Demo and repository links that returned 404 on 2026-12-23. Remove an entry once it works.
const DEAD_LINKS = new Set([
  "https://nyxai-demo.vercel.app",
  "https://voicecanvas.vercel.app",
  "https://codesage-agent.vercel.app",
  "https://morphlens.vercel.app",
  "https://dreamforge-3d.vercel.app",
  ...["VoiceCanvas", "CodeSage", "ChronoAI", "MorphLens", "DreamForge"].map((r) => `https://github.com/nyxus-git/${r}`),
  // Generic verification page, not a credential.
  "https://coursera.org/verify",
]);

export const liveUrl = (url?: string | null) => (url && !DEAD_LINKS.has(url) ? url : null);

// Performance figures with no source are left out of the page.
const UNSOURCED = /\d(\.\d+)?\s?(%|ms\b|fps\b)|sub-\d|sub-second|zero[- ]hallucination|industry-leading/i;
export function withoutClaims(text: string) {
  return text
    .split("\n")
    .map((line) => line.split(/(?<=[.!?])\s+/).filter((s) => !UNSOURCED.test(s)).join(" "))
    .join("\n");
}

// Exact old strings only, so anything edited in the admin panel shows as written.
const REWRITES: Record<string, string> = {
  "Hi, I'm Rohan Mane, an aspiring machine learning engineer and full stack developer with hands-on experience in AI, open source contributions, and Linux. I completed an internship at DIAT-DRDO, where I worked on computer vision and signal processing systems.":
    "I'm an AI engineer working on generative AI: retrieval-augmented search, AI agents and LLM features inside real products, with Python backends behind them.",
  "AI Engineer,ML Engineer,Full Stack Developer,Linux Enthusiast,Open Source Contributor":
    "AI Engineer,Generative AI,Python Backend",
  "Building intelligent systems that make a real impact":
    "I build generative AI products: RAG, AI agents and the Python backends that run them.",
  "I'm driven by the desire to build intelligent systems and innovative tech solutions. Passionate about open source, AI research, and creating tools that solve real-world problems. Let's connect and build something amazing together!":
    "Outside work I build NyxAI, a voice agent that runs local models on Linux, and DocMind, which answers questions from documents with page citations.",
};

// Removes emoji and long dashes from any value returned by the API.
export function clean<T>(value: T): T {
  if (typeof value === "string") {
    return (REWRITES[value] ?? value)
      .replace(/[\p{Extended_Pictographic}\u{FE0F}]\s*/gu, (m) => (/[©®™]/.test(m) ? m : ""))
      .replace(/ [—–] /g, ": ")
      .replace(/ \(\)/g, "")
      .replace(/—/g, ", ") as T;
  }
  if (Array.isArray(value)) return value.map(clean) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, clean(v)])) as T;
  }
  return value;
}

export const shortTitle = (title: string) => title.split(/: | — /)[0];
export const firstSentence = (text: string) => text.split(/(?<=[.!?])\s+/)[0];
export const realEmail = (email?: string | null) => (email && !email.endsWith("@example.com") ? email : null);

export function formatDate(value?: string | null) {
  if (!value || value.toLowerCase() === "present") return "now";
  if (/^[A-Za-z]{3}\s\d{4}$/.test(value)) return value;
  const d = new Date(value);
  return isNaN(d.getTime()) ? value : d.toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
}

export function monthsBetween(start: string, end?: string | null) {
  const a = new Date(`1 ${start}`);
  const b = !end || end.toLowerCase() === "present" ? new Date() : new Date(`1 ${end}`);
  const n = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth() + 1;
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export function duration(months: number) {
  const y = Math.floor(months / 12);
  const m = months % 12;
  return [y && `${y} yr`, m && `${m} mo`].filter(Boolean).join(" ");
}

// Placeholder certificates that an old backend seed inserted. They were never earned.
export const SEEDED_CERTIFICATES = new Set(["ML-SPEC-2024-DL", "DL-SPEC-2024-DL", "IBM-PY-DS-2023", "LF-LFS101-2023", "FCC-RWD-2022"]);

type Lines = {
  kind: string;
  problem: string;
  built: string;
  figure?: { value: string; unit: string };
  // Replaces database text that disagrees with the repository.
  override?: { description: string; long_description: string; features: string[]; architecture: string; tech_stack: string[] };
};

// Figures are test functions counted in the public repositories on 2026-12-23.
export const PROJECT_LINES: Record<string, Lines> = {
  nyxai: {
    kind: "Local desktop agent",
    problem: "Voice assistants send audio to a server and cannot drive a Linux desktop.",
    built: "A voice and desktop agent that runs on Ollama, with memory and tool calling on Hyprland.",
    figure: { value: "312", unit: "test functions" },
  },
  docmind: {
    kind: "Document search and answers",
    problem: "Document chatbots answer confidently when the source says nothing.",
    built: "Hybrid search on pgvector with server-checked page citations, and a refusal when evidence is missing.",
    figure: { value: "43", unit: "test functions" },
    override: {
      description: "Ask questions of contracts, filings and reports. Every answer cites the page it came from, and DocMind says so when the documents do not cover the question.",
      long_description: "DocMind is a document research workspace for work where a wrong answer is expensive.\n\n### Answers you can check\nCitations map to stored chunks and page numbers on the server. References the model invents are stripped. In source-only mode it declines to answer when evidence is absent.\n\n### Small to run\nIt is designed for a single 2 vCore, 4 GB server, with the job queue held in PostgreSQL.",
      features: ["Hybrid search with pgvector and full-text search, merged by reciprocal rank fusion.", "Server-side citation checks against page numbers.", "Separate workspaces, with every query and file access scoped to one.", "Ingestion for PDF, DOCX, TXT and Markdown, with OCR fallback."],
      architecture: "A FastAPI service and a single worker share PostgreSQL 16. Files go to Cloudflare R2. Gemini provides generation and embeddings. The front end is a static Next.js export behind Caddy.",
      tech_stack: ["Python", "FastAPI", "PostgreSQL", "pgvector", "Gemini", "Next.js", "TypeScript"],
    },
  },
  voicecanvas: { kind: "Voice to image", problem: "Typing and retyping prompts slows down visual exploration.", built: "A canvas that takes spoken prompts through Whisper and redraws with SDXL Turbo." },
  codesage: { kind: "Code review agent", problem: "Model code reviewers often suggest patches that do not compile.", built: "A pull request reviewer that reads the syntax tree and tests each patch in a container." },
  chronoai: { kind: "Meeting assistant", problem: "Decisions made in meetings rarely reach the task tracker.", built: "Speaker-separated transcripts that turn commitments into Linear and Jira tickets." },
  morphlens: { kind: "Video analysis", problem: "Face swaps are hard to spot on a live camera feed.", built: "A video pipeline that tracks facial landmarks and scores frames for manipulation." },
  dreamforge: { kind: "Text to 3D", problem: "Generated 3D models usually need cleanup before a game engine accepts them.", built: "A Gaussian splatting pipeline that exports textured GLB files with collision meshes." },
};

// Screenshots are shown only for projects whose images are real captures.
export const HAS_SCREENSHOTS = new Set(["nyxai", "docmind"]);
