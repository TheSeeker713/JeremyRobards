import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="shell section">
      <div className="page-intro"><h1>Page not found</h1><p>The address may have changed. You can browse the portfolio or open the résumé.</p></div>
      <div className="actions"><Link className="button primary" href="/work/">Browse work</Link><Link className="button secondary" href="/resume/">View résumé</Link></div>
    </main>
  );
}
