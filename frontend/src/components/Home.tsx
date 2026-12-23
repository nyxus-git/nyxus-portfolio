"use client";

import { useEffect, useState } from "react";
import { getAbout, getBlogs, getCertifications, getExperiences, getProjects, getSkills } from "@/lib/api";
import { present, type SiteData } from "@/lib/site";
import { Navbar } from "@/components/sections/Navbar";
import { Masthead } from "@/components/sections/Masthead";
import { BestProject } from "@/components/sections/BestProject";
import { About } from "@/components/sections/About";
import { Skills } from "@/components/sections/Skills";
import { AiPlayground } from "@/components/sections/AiPlayground";
import { ModelHub } from "@/components/sections/ModelHub";
import { Project } from "@/components/sections/Project";
import { GitHubActivity } from "@/components/sections/GitHubActivity";
import { Experience } from "@/components/sections/Experience";
import { Education } from "@/components/sections/Education";
import { Certification } from "@/components/sections/Certification";
import { Blog } from "@/components/sections/Blog";
import { ContactForm } from "@/components/sections/ContactForm";
import { Footer } from "@/components/sections/Footer";

export function Home({ initial }: { initial: SiteData }) {
  const [data, setData] = useState(initial);

  // Refresh after load so admin edits show at once. A failed request keeps what we have.
  useEffect(() => {
    Promise.all([getAbout(), getProjects(), getSkills(), getExperiences(), getCertifications(), getBlogs()]).then(
      ([about, projects, skills, experiences, certifications, blogs]) => {
        const next = present({ about, projects, skills, experiences, certifications, blogs });
        setData((old) => ({
          about: next.about ?? old.about,
          projects: next.projects.length ? next.projects : old.projects,
          skills: next.skills.length ? next.skills : old.skills,
          experiences: next.experiences.length ? next.experiences : old.experiences,
          certifications: next.certifications.length ? next.certifications : old.certifications,
          blogs: next.blogs.length ? next.blogs : old.blogs,
        }));
      },
    );
  }, []);

  return (
    <>
      <Navbar />
      <main>
        <Masthead data={data} />
        <BestProject projects={data.projects} />
        <About about={data.about} />
        <Skills skills={data.skills} />
        <AiPlayground />
        <ModelHub />
        <Project projects={data.projects} />
        <GitHubActivity />
        <Experience experiences={data.experiences} />
        <Education />
        <Certification certifications={data.certifications} />
        <Blog blogs={data.blogs} />
        <ContactForm about={data.about} />
      </main>
      <Footer />
    </>
  );
}
