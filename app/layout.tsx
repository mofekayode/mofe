import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import "./components.css";
import { site } from "@/lib/site";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Mofe Kayode · Engineer, founder, builder of AI systems",
    template: "%s · Mofe Kayode",
  },
  description: site.description,
  keywords: ["Mofe Kayode", "Software Engineer", "CTO", "PrepProof", "AI systems", "RAG", "Agents", "Case studies"],
  authors: [{ name: site.name, url: site.url }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: site.url,
    siteName: site.name,
    title: "Mofe Kayode · Engineer, founder, builder of AI systems",
    description: site.description,
  },
  twitter: {
    card: "summary_large_image",
    title: "Mofe Kayode · Engineer, founder, builder of AI systems",
    description: site.description,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
  ],
};

// Runs before paint: use the stored theme (dark by default, as the site always has) and flag JS so reveal
// styles only hide content when they can also show it again.
const preload = `(function(){try{var d=document.documentElement,t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark'){t='dark'}d.setAttribute('data-theme',t);d.classList.add('js')}catch(e){}})()`;

/**
 * The shell every page shares. The chrome lives one level down, in a route group per audience:
 * app/(site) is mofekayode.com, and app/(upwork) is upwork.mofekayode.com (see proxy.ts), which
 * leaves out every contact detail because Upwork doesn't allow them before a contract starts.
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" className={inter.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: preload }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
