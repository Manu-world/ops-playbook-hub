import type { Metadata } from "next";
import Link from "next/link";
import { activeBackend } from "@/lib/db";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ops Playbook Hub",
  description: "Collaborative runbook manager with full revision history.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const backend = activeBackend();
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <div className="container header-inner">
            <Link href="/" className="brand">
              <span className="brand-mark">OPH</span>
              <span className="brand-text">Ops Playbook Hub</span>
            </Link>
            <nav className="nav">
              <Link href="/" className="nav-link">
                Runbooks
              </Link>
              <Link href="/runbooks/new" className="btn btn-primary">
                + New runbook
              </Link>
            </nav>
          </div>
        </header>
        <main className="container main">{children}</main>
        <footer className="site-footer">
          <div className="container footer-inner">
            <span>Ops Playbook Hub</span>
            <span className={`backend-badge ${backend}`}>
              storage: {backend === "mongodb" ? "MongoDB" : "local file (default)"}
            </span>
          </div>
        </footer>
      </body>
    </html>
  );
}
