import type { Metadata, Viewport } from "next";
import { Lato, Raleway } from "next/font/google";
import "@/styles/globals.css";
import { siteConfig } from "@/config/site";
import { themeInitScript } from "@/lib/theme";
import { introInitScript } from "@/lib/introScript";
import { Providers } from "@/components/layout/Providers";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Cursor } from "@/components/layout/Cursor";
import { IntroLoader } from "@/components/intro/IntroLoader";
import { styleCss } from "@/data/style";

// Typographie et espacements réglés dans Figma (page « Portfolio — Styles »).
const figmaStyle = styleCss();

// Titres : Raleway (variable) — Textes : Lato.
const display = Raleway({
  subsets: ["latin"],
  variable: "--font-display-face",
  display: "swap",
});
const body = Lato({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
  weight: ["300", "400", "700", "900"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} — ${siteConfig.role}`,
    template: `%s — ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  authors: [{ name: siteConfig.name }],
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    siteName: siteConfig.name,
    title: `${siteConfig.name} — ${siteConfig.role}`,
    description: siteConfig.description,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} — ${siteConfig.role}`,
    description: siteConfig.description,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3f0ea" },
    { media: "(prefers-color-scheme: dark)", color: "#0c0c0d" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="dark"
      data-theme-mode="auto"
      suppressHydrationWarning
      className={`${display.variable} ${body.variable} antialiased`}
    >
      <head>
        {/* Applique le thème (choix mémorisé ou heure locale) avant le premier rendu : aucun flash. */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        {/* Décide si l'écran d'intro s'affiche (1re visite de la session) avant le premier rendu. */}
        <script dangerouslySetInnerHTML={{ __html: introInitScript }} />
        {figmaStyle && <style id="figma-style" dangerouslySetInnerHTML={{ __html: figmaStyle }} />}
      </head>
      <body>
        <Providers>
          <Header />
          <div id="contenu" tabIndex={-1} className="outline-none">
            {children}
          </div>
          <Footer />
          <Cursor />
          <IntroLoader />
        </Providers>
        <div className="grain" aria-hidden />
      </body>
    </html>
  );
}
