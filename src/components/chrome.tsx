"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "./preferences";
import { site } from "@/content/site";

const routes = [
  ["/work/", "Work"],
  ["/reel/", "Reel"],
  ["/about/", "About"],
  ["/resume/", "Résumé"],
];

export function Header() {
  const pathname = usePathname();
  return (
    <header className="site-header">
      <div className="shell header-row">
        <Link href="/" className="wordmark" aria-label="JR Jeremy Robards home"><span aria-hidden="true">JR</span>{" "}<strong>Jeremy Robards</strong></Link>
        <nav aria-label="Main navigation">
          {routes.map(([href, label]) => (
            <Link key={href} href={href} aria-current={pathname === href ? "page" : pathname.startsWith(href) ? "location" : undefined}>{label}</Link>
          ))}
        </nav>
        <div className="header-actions"><a className="header-contact" href={"mailto:" + site.email}>Contact <span aria-hidden="true">↗</span></a><ThemeToggle /></div>
      </div>
    </header>
  );
}
