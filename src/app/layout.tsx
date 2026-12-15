import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { SitePreferencesProvider } from "@/components/site-preferences";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://jeremieboyoma.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Jérémie Boyoma — Designer & développeur indépendant", template: "%s — Jérémie Boyoma" },
  description: "Designer et développeur indépendant. Je crée des identités et des expériences digitales singulières.",
  openGraph: {
    title: "Jérémie Boyoma — Designer & développeur indépendant",
    description: "Identités visuelles et expériences digitales conçues avec intention.",
    type: "website",
    locale: "fr_FR",
    url: siteUrl,
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" data-theme="dark" data-accent="red">
      <body>
        <SitePreferencesProvider>
          <Navbar />
          <main>{children}</main>
          <Footer />
        </SitePreferencesProvider>
      </body>
    </html>
  );
}
