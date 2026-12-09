"use client";

import Link from "next/link";
import { useEffect } from "react";
import { articles } from "@/content/writing";

export default function LegacyArticle() {
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get("slug");
    const entry = articles.find((article) => article.previous === slug);
    if (entry) window.location.replace("/writing/" + entry.slug + "/");
  }, []);

  return (
    <main id="main" className="shell section">
      <div className="page-intro"><h1>Writing archive</h1><p>Choose an article to open it.</p></div>
      <ul>{articles.map((article) => <li key={article.slug}><Link href={"/writing/" + article.slug + "/"}>{article.title}</Link></li>)}</ul>
    </main>
  );
}
