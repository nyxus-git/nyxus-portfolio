import type { About, BlogPost, Certification, Experience, Project, Skill } from "./api";
import { clean, liveUrl, PROJECT_LINES, withoutClaims, HAS_SCREENSHOTS, SEEDED_CERTIFICATES } from "./content";

export type SiteData = {
  about: About | null;
  projects: Project[];
  skills: Skill[];
  experiences: Experience[];
  certifications: Certification[];
  blogs: BlogPost[];
};

export function presentProject(raw: Project): Project {
  const p = clean(raw);
  const slug = p.slug ?? String(p.id);
  const lines = PROJECT_LINES[slug];
  const personal = Boolean(lines);
  const merged = { ...p, ...lines?.override };
  // Company projects and new entries keep their text as written.
  if (personal && !lines.override) {
    merged.description = withoutClaims(merged.description);
    merged.long_description = merged.long_description && withoutClaims(merged.long_description);
    merged.architecture = merged.architecture && withoutClaims(merged.architecture);
    merged.features = merged.features?.map(withoutClaims).filter((f) => !f.endsWith(":") && f.trim());
  }
  if (personal && !HAS_SCREENSHOTS.has(slug)) {
    merged.image_url = null;
    merged.screenshots = [];
  }
  return { ...merged, github_url: liveUrl(merged.github_url), live_url: liveUrl(merged.live_url) };
}

export function present(data: SiteData): SiteData {
  return {
    ...clean(data),
    projects: data.projects.filter((p) => p.is_visible !== 0).map(presentProject),
    blogs: clean(data.blogs),
    certifications: clean(data.certifications).filter((c) => !SEEDED_CERTIFICATES.has(c.credential_id ?? "")),
  };
}

const API = process.env.NEXT_PUBLIC_API_URL || "https://api.rohanmane.dev/api";

async function load<T>(path: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(`${API}${path}`, { next: { revalidate: 60 }, signal: AbortSignal.timeout(8000) });
    return res.ok ? await res.json() : fallback;
  } catch {
    return fallback;
  }
}

// Server-side first paint. The browser refreshes the same data after load.
export async function loadSite(): Promise<SiteData> {
  const [about, projects, skills, experiences, certifications, blogs] = await Promise.all([
    load<About | null>("/about", null),
    load<Project[]>("/projects/", []),
    load<Skill[]>("/skills", []),
    load<Experience[]>("/experience/", []),
    load<Certification[]>("/certifications/", []),
    load<BlogPost[]>("/blogs/", []),
  ]);
  return present({ about, projects, skills, experiences, certifications, blogs });
}
