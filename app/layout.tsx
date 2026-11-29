import type { Metadata, Viewport } from "next";
import { Toaster } from "sonner";

import { WebVitals } from "@/components/WebVitals";
import { siteUrl } from "@/lib/utils";

import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "FreeTree — a free, open-source link in bio",
    template: "%s | FreeTree",
  },
  description:
    "FreeTree is a free, open-source link-in-bio page builder. Claim your username, customize your page, and share every link in one place. No ads, no paywalls, no branding.",
  keywords: [
    "link in bio",
    "linktree alternative",
    "open source",
    "free link page",
    "creator page",
  ],
  authors: [{ name: "FreeTree contributors" }],
  openGraph: {
    type: "website",
    title: "FreeTree — a free, open-source link in bio",
    description:
      "One link for everything you make. Free forever, open source, privacy-friendly analytics.",
    url: siteUrl(),
    siteName: "FreeTree",
    images: [{ url: `${siteUrl()}/api/og`, alt: "FreeTree" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "FreeTree — a free, open-source link in bio",
    description:
      "One link for everything you make. Free forever, open source, privacy-friendly analytics.",
    images: [`${siteUrl()}/api/og`],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen font-sans">
        {children}
        <Toaster position="top-center" richColors closeButton />
        <WebVitals />
      </body>
    </html>
  );
}
