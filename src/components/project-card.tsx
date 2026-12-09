import Link from "next/link";
import type { Project } from "@/content/projects";

export function ProjectVisual({ project, priority = false }: { project: Project; priority?: boolean }) {
  const image = project.image;
  return (
    <div className={"project-visual art-" + project.art}>
      {image ? (
        <picture>
          <source srcSet={`/media/${image.file}-640.webp 640w, /media/${image.file}.webp ${image.width}w`}
            sizes="(max-width: 700px) 100vw, 60vw" type="image/webp" />
          {/* The static export uses checked-in artwork and generated width variants. */}
          <img src={`/media/${image.file}.webp`} width={image.width} height={image.height} alt={image.alt}
            loading={priority ? "eager" : "lazy"} decoding="async" />
        </picture>
      ) : (
        <span className="project-tile-type" aria-hidden="true">{project.title}</span>
      )}
    </div>
  );
}

export function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="project-card">
      <Link href={"/work/" + project.slug + "/"} className="project-card-link">
        <ProjectVisual project={project} />
        <div className="project-card-copy">
          <p className="eyebrow">{project.label}</p>
          <h3>{project.title}</h3>
          <p>{project.intro}</p>
          <span className="card-arrow" aria-hidden="true">↗</span>
        </div>
      </Link>
    </article>
  );
}
