import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { projects } from "@/content/projects";
import { ProjectCard, ProjectVisual } from "@/components/project-card";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

async function getProject(params: Props["params"]) {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  if (!project) notFound();
  return project;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await getProject(params);
  return {
    title: project.title,
    description: project.intro,
    alternates: { canonical: "/work/" + project.slug + "/" },
    ...(project.image ? { openGraph: { images: ["/media/" + project.image.file + ".webp"] } } : {}),
  };
}

export default async function CaseStudy({ params }: Props) {
  const project = await getProject(params);
  const related = projects.filter((item) => item.slug !== project.slug && item.categories.some((category) => project.categories.includes(category))).slice(0, 2);
  return (
    <main id="main" className="shell section case-study">
      <Link className="text-link back" href="/work/">← All work</Link>
      <div className="page-intro"><p className="eyebrow">{project.label}</p><h1>{project.title}</h1><p>{project.intro}</p></div>
      <ProjectVisual project={project} priority />
      <div className="case-grid">
        <aside aria-label="Project details">
          <dl><dt>My role</dt><dd>{project.role}</dd><dt>Status</dt><dd>{project.status}</dd><dt>Tools</dt><dd>{project.stack.join(" · ")}</dd></dl>
          <div className="evidence">{project.links.map((link) => <a className="text-link" key={link.href} href={link.href}>{link.label} <span aria-hidden="true">↗</span></a>)}</div>
        </aside>
        <div className="prose">{project.sections.map((section) => <section key={section.title}><h2>{section.title}</h2><p>{section.text}</p></section>)}</div>
      </div>
      {related.length > 0 && <section className="related"><h2>Related work</h2><div className="project-grid">{related.map((item) => <ProjectCard key={item.slug} project={item} />)}</div></section>}
    </main>
  );
}
