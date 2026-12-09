import type { Metadata } from "next";
import Link from "next/link";
import { articles } from "@/content/writing";

export const metadata: Metadata = { title: "Writing", alternates: { canonical: "/writing/" } };

export default function Writing() {
  return (
    <main id="main" className="shell section">
      <div className="page-intro"><h1>Writing</h1><p>Notes on building my portfolio and working across creative media.</p></div>
      <div className="prose">{articles.map((article) => (
        <section key={article.slug}><h2><Link href={"/writing/" + article.slug + "/"}>{article.title}</Link></h2><time dateTime={article.date}>October 16, 2025</time><p>{article.paragraphs[0]}</p></section>
      ))}</div>
    </main>
  );
}
