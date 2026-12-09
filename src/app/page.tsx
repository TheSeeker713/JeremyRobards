import type { Metadata } from "next";
import Link from "next/link";
import { ProjectCard } from "@/components/project-card";
import { HeroGraphics } from "@/components/graphics/hero-graphics";
import { projects } from "@/content/projects";
import { site } from "@/content/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <main id="main">
      <section className="hero">
        <div className="shell hero-grid">
          <div className="hero-copy">
            <p className="eyebrow hero-label">Creative technologist <span aria-hidden="true">/</span> New Mexico</p>
            <h1>Jeremy<br />Robards<span>.</span></h1>
            <p className="hero-intro">I build interactive websites, AI prototypes, games, and films.</p>
            <div className="actions">
              <Link className="button primary" href="/work/">Explore my work <span aria-hidden="true">↗</span></Link>
              <Link className="button secondary" href="/resume/">View résumé</Link>
            </div>
          </div>
          <HeroGraphics />
        </div>
      </section>
      <section className="shell section selected" aria-labelledby="selected-work">
        <div className="section-heading">
          <h2 id="selected-work">Selected work</h2>
          <Link className="text-link" href="/work/">All projects <span aria-hidden="true">↗</span></Link>
        </div>
        <div className="project-grid">
          {projects.filter((project) => project.featured).map((project) => <ProjectCard key={project.slug} project={project} />)}
        </div>
      </section>
      <section className="section contact-strip" aria-labelledby="contact-heading">
        <div className="shell section-heading">
          <div><h2 id="contact-heading">Let’s work together.</h2><p>Web development, interactive media, and video production.</p></div>
          <a className="button primary" href={"mailto:" + site.email}>Email Jeremy <span aria-hidden="true">↗</span></a>
        </div>
      </section>
    </main>
  );
}
