import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { articles } from "@/content/writing";

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return articles.map(({ slug }) => ({ slug }));
}
async function findArticle({ params }: Props) {
  const { slug } = await params;
  const article = articles.find((entry) => entry.slug === slug);
  if (!article) notFound();
  return article;
}
export async function generateMetadata(props: Props): Promise<Metadata> {
  const article = await findArticle(props);
  return { title: article.title, alternates: { canonical: "/writing/" + article.slug + "/" } };
}
export default async function Article(props: Props) {
  const article = await findArticle(props);
  return (
    <main id="main" className="shell section">
      <Link className="text-link back" href="/writing/">← Writing</Link>
      <article><div className="page-intro"><p className="eyebrow"><time dateTime={article.date}>October 16, 2025</time></p><h1>{article.title}</h1></div>
        <div className="prose">{article.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
      </article>
    </main>
  );
}
