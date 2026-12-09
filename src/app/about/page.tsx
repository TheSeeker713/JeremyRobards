import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "About", alternates: { canonical: "/about/" } };

export default function About() {
  return (
    <main id="main" className="shell section about-page">
      <div className="page-intro"><p className="eyebrow">New Mexico</p><h1>About Jeremy</h1><p>I’m a creative technologist and the co-founder and CTO of Mycelia Interactive.</p></div>
      <div className="prose about-prose">
        <section><h2>Web and interactive media</h2><p>I build interactive websites and prototypes, with a focus on responsive interfaces, design, and real-time behavior. Recent work includes the Mycelia Interactive studio site, the Liminal Sin voice-controlled prototype, and the SWASHPAWS browser game.</p></section>
        <section><h2>Film, editing, and sound</h2><p>My background includes client video editing, motion graphics, drone videography, and sound design. The reel brings together original production samples and credits.</p></section>
        <section><h2>Education</h2><p>I’m pursuing a B.S. in Innovation and Entrepreneurship at Columbia College. I’ve also studied AI computer engineering at Maestro College and completed full-stack web and prompt engineering training at Zero To Mastery Academy.</p></section>
        <section><h2>Contact</h2><p>For web development, interactive media, or video production, reach me at <a href={"mailto:" + site.email}>{site.email}</a>.</p></section>
      </div>
      <div className="actions"><Link className="button primary" href="/resume/">View résumé</Link><Link className="button secondary" href="/reel/">Watch the reel</Link></div>
    </main>
  );
}
