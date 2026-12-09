import type { Metadata } from "next";
import { ProjectIndex } from "@/components/project-index";
import { projects } from "@/content/projects";

export const metadata: Metadata = { title: "Work", alternates: { canonical: "/work/" } };

export default function Work() {
  return (
    <main id="main" className="shell section">
      <div className="page-intro"><h1>Work</h1><p>Explore websites, software, games, and films. Each project explains my role and links to work you can see for yourself.</p></div>
      <ProjectIndex projects={projects} />
    </main>
  );
}
