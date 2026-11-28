import type { Metadata } from "next";
import { Inter, Syne, IBM_Plex_Mono } from "next/font/google";
import SiteHeader from "@/components/layout/SiteHeader";
import SiteFooter from "@/components/layout/SiteFooter";
import CosmicBackground from "@/components/layout/CosmicBackground";
import "./globals.css";

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

const display = Syne({
  subsets: ["latin"],
  variable: "--font-display",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
  "https://rakan-portfolio.netlify.app";

const title = "Rakan Al Hakim | Software Engineer & Systems Thinker";
const description =
  "Engineering across software, artificial intelligence, data systems, infrastructure, and emerging technologies. Based in Riyadh, Saudi Arabia.";

export const metadata: Metadata = {
  title: {
    default: title,
    template: "%s | Rakan Al Hakim",
  },
  description,
  metadataBase: new URL(siteUrl),
  authors: [{ name: "Rakan Al Hakim" }],
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.png", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", type: "image/png" }],
    shortcut: ["/favicon.png"],
  },
  openGraph: {
    title,
    description,
    type: "website",
    locale: "en_US",
    url: siteUrl,
    images: [
      {
        url: "/projects/rakan.png",
        width: 1200,
        height: 630,
        alt: "Rakan Al Hakim | Portfolio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/projects/rakan.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable} ${mono.variable}`}>
      <body className="font-sans">
        <CosmicBackground />
        <SiteHeader />
        <main className="relative min-h-screen">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
