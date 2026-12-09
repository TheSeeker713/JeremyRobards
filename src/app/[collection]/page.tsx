import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProjectCard } from "@/components/project-card";
import { projects } from "@/content/projects";
import type { Discipline } from "@/content/disciplines";

const collections = {
  mpd: { title: "Motion Picture & Design", description: "Film, motion graphics, and visual storytelling.", categories: ["film"], reel: true },
  aidev: { title: "AI Development", description: "Applied AI, creative production, and real-time interactive prototypes.", categories: ["ai"] },
  iis: { title: "Interactive Immersive Systems", description: "Interactive websites, games, and immersive projects.", categories: ["web", "games"] },
} satisfies Record<string, { title: string; description: string; categories: Discipline[]; reel?: boolean }>;

type Props = { params: Promise<{ collection: string }> };
export function generateStaticParams() {
  return Object.keys(collections).map((collection) => ({ collection }));
}
async function findCollection({ params }: Props) {
  const { collection } = await params;
  if (!Object.hasOwn(collections, collection)) notFound();
  return { collection, ...collections[collection as keyof typeof collections] };
}
export async function generateMetadata(props: Props): Promise<Metadata> {
  const item = await findCollection(props);
  return { title: item.title, description: item.description, alternates: { canonical: "/" + item.collection + "/" } };
}
export default async function Collection(props: Props) {
  const item = await findCollection(props);
  const list = projects.filter((project) => item.categories.some((category) => project.categories.includes(category)));
  return (
    <main id="main" className="shell section">
      <Link className="text-link back" href="/work/">← All work</Link>
      <div className="page-intro"><h1>{item.title}</h1><p>{item.description}</p>
        {"reel" in item && <Link className="text-link" href="/reel/">Watch the reel ↗</Link>}
      </div>
      <div className="project-grid">{list.map((project) => <ProjectCard key={project.slug} project={project} />)}</div>
    </main>
  );
}
