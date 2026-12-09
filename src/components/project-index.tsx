"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { disciplines, type Discipline } from "@/content/disciplines";
import type { Project } from "@/content/projects";
import { ProjectCard } from "./project-card";

const event = "portfolio-filter";

function subscribe(update: () => void) {
  window.addEventListener("popstate", update);
  window.addEventListener(event, update);
  return () => {
    window.removeEventListener("popstate", update);
    window.removeEventListener(event, update);
  };
}

function readDiscipline() {
  const value = new URLSearchParams(window.location.search).get("discipline");
  return value && Object.hasOwn(disciplines, value) ? value as Discipline : null;
}

function hrefFor(discipline: Discipline | null) {
  return discipline ? "/work/?discipline=" + discipline : "/work/";
}

export function ProjectIndex({ projects }: { projects: Project[] }) {
  const selected = useSyncExternalStore(subscribe, readDiscipline, () => null);
  const visible = selected ? projects.filter((project) => project.categories.includes(selected)) : projects;
  const filters: [Discipline | null, string][] = [[null, "All work"], ...Object.entries(disciplines) as [Discipline, string][]];

  return (
    <>
      <div className="filter-bar">
        <nav aria-label="Filter projects">
          {filters.map(([key, label]) => (
            <a key={label} className="filter" href={hrefFor(key)} aria-current={key === selected ? "true" : undefined}
              onClick={(event_) => {
                if (event_.metaKey || event_.ctrlKey || event_.shiftKey || event_.altKey || event_.button !== 0) return;
                event_.preventDefault();
                if (key === selected) return;
                window.history.pushState(null, "", hrefFor(key));
                window.dispatchEvent(new Event(event));
              }}>{label}</a>
          ))}
        </nav>
        <p aria-live="polite">{visible.length} {visible.length === 1 ? "project" : "projects"}</p>
      </div>
      <div className="project-grid">{visible.map((project) => <ProjectCard key={project.slug} project={project} />)}</div>
      {visible.length === 0 && <p>No projects in this discipline. <Link href="/work/">See all work</Link>.</p>}
    </>
  );
}
