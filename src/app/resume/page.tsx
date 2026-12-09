import type { Metadata } from "next";
import { resume } from "@/content/resume";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Résumé", alternates: { canonical: "/resume/" } };

export default function Resume() {
  return (
    <main id="main" className="shell section resume-page">
      <div className="page-intro"><p className="eyebrow">Résumé</p><h1>{resume.name}</h1><p>{resume.tagline}</p>
        <ul className="resume-contact"><li>New Mexico</li><li><a href={"mailto:" + resume.email}>{resume.email}</a></li><li><a href={site.linkedin}>LinkedIn</a></li><li><a href={site.github}>GitHub</a></li></ul>
      </div>
      <div className="actions resume-actions"><a className="button primary" href="/jeremy-robards-resume.pdf" download>Download résumé PDF <span aria-hidden="true">↓</span></a></div>
      <div className="prose resume-content">
        {resume.sections.map((section) => (
          <section key={section.title}>
            <h2>{section.title}</h2>
            {section.items.map((item) => (
              <div className="resume-item" key={item.title || section.title}>
                {item.title && <h3>{item.title}</h3>}
                {item.detail && <p className="resume-detail">{item.detail}</p>}
                {item.points.length === 1 ? <p>{item.points[0]}</p> : <ul>{item.points.map((point) => <li key={point}>{point}</li>)}</ul>}
                {item.link && <p><a href={item.link.href}>{item.link.label}</a></p>}
              </div>
            ))}
          </section>
        ))}
      </div>
    </main>
  );
}
