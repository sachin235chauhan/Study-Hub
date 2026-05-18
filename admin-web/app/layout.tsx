import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "UniPYQ Hub - Admin",
  description: "Manage PYQs, universities, and users",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="layout">
          <aside className="sidebar">
            <h1 className="brand">UniPYQ Hub</h1>
            <nav>
              <Link href="/">Dashboard</Link>
              <Link href="/pyqs/pending">Pending PYQs</Link>
              <Link href="/pyqs/upload">Upload PYQ</Link>
              <Link href="/universities">Universities</Link>
              <Link href="/announcements">Announcements</Link>
              <Link href="/analytics">Analytics</Link>
              <Link href="/login">Sign in</Link>
            </nav>
          </aside>
          <main className="main">{children}</main>
        </div>
      </body>
    </html>
  );
}
