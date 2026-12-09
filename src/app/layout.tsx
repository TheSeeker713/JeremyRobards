import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/chrome";
import { site } from "@/content/site";
import "@/styles/globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "Jeremy Robards · Creative Technologist", template: "%s · Jeremy Robards" },
  description: site.description,
  openGraph: {
    type: "website",
    siteName: site.name,
    images: [{ url: "/media/social-card.webp", width: 1200, height: 630, alt: "Jeremy Robards, creative technologist" }],
  },
  twitter: { card: "summary_large_image" },
  icons: { icon: "/icon.svg" },
};

const themeScript = 'try{if(localStorage.getItem("jeremyrobards-theme")==="dark")document.documentElement.dataset.theme="dark"}catch{}';

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <Header />
        {children}
        <footer className="site-footer">
          <div className="shell footer-row">
            <Link className="footer-name" href="/">Jeremy Robards <span>· New Mexico</span></Link>
            <nav aria-label="Elsewhere">
              <a href={"mailto:" + site.email}>Email</a>
              <a href={site.github}>GitHub</a>
              <a href={site.linkedin}>LinkedIn</a>
              <a href={site.contra}>Contra</a>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}
