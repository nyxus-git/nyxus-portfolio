import Image from "next/image";
import Link from "next/link";
import { getImageUrl } from "@/lib/api";
import type { SiteData } from "@/lib/site";
import { monthsBetween, duration, PROJECT_LINES } from "@/lib/content";

export function Masthead({ data }: { data: SiteData }) {
  const { about, experiences } = data;
  const current = experiences.find((e) => !e.end_date || e.end_date.toLowerCase() === "present");
  const months = experiences.reduce((n, e) => n + monthsBetween(e.start_date, e.end_date), 0);
  const products = current?.projects?.filter((p) => p.is_published !== false && (p.live_url || p.links?.length)).length ?? 0;
  const roles = about?.roles?.split(",").map((r) => r.trim()).slice(0, 3) ?? ["AI Engineer", "ML Engineer"];
  const photo = getImageUrl(about?.profile_image) ?? "/profile.jpeg";

  const readings = [
    { value: months ? duration(months) : 0, unit: `experience across ${experiences.length} roles`, href: "#experience" },
    { value: products, unit: "live products at my current job", href: "#experience" },
    { value: PROJECT_LINES.nyxai.figure!.value, unit: "test functions in NyxAI", href: "/projects/nyxai" },
  ].filter((r) => r.value);

  return (
    <header id="home" className="band wrap pt-10 min-[900px]:pt-16">
      <div className="grid items-end gap-8 min-[900px]:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div className="pb-4 min-[900px]:pb-12">
          <p className="status small">Available for work</p>
          <h1 className="h-hero mt-4">{about?.name ?? "Rohan Mane"}</h1>
          <p className="label mt-5">{roles.join(" / ")}</p>
          <p className="lead mt-4 max-w-[36ch]">{about?.tagline ?? "I build Python backends and LLM features, and run local models on Linux."}</p>
          <div className="btns mt-8">
            <a href="#best-project" className="btn btn-solid">See the work</a>
            <a href="#contact" className="btn">Contact me</a>
            <a href={about?.github_url ?? "https://github.com/nyxus-git"} target="_blank" rel="noreferrer" className="btn">GitHub</a>
            {about?.linkedin_url && <a href={about.linkedin_url} target="_blank" rel="noreferrer" className="btn">LinkedIn</a>}
          </div>
        </div>

        <figure className="mx-auto w-full max-w-md">
          {/* The photo has a white backdrop; multiply lets the panel colour show through it. */}
          <div className="relative aspect-square overflow-hidden rounded-t-full bg-[#ffd7a8]">
            <Image src={photo} alt={about?.name ?? "Rohan Mane"} fill priority sizes="(min-width: 900px) 448px, 100vw" className="object-cover mix-blend-multiply" />
          </div>
          <figcaption className="label border-t py-3 text-center">
            {current ? `${current.job_title}, ${about?.location ?? current.location}` : about?.location}
          </figcaption>
        </figure>
      </div>

      <ul className="grid border-t sm:grid-cols-3">
        {readings.map((r) => (
          <li key={r.unit} className="border-b sm:border-b-0">
            <Link href={r.href} className="block py-5 hover:bg-secondary sm:px-4">
              <span className="num">{r.value}</span>
              <span className="label">{r.unit}</span>
            </Link>
          </li>
        ))}
      </ul>
    </header>
  );
}
