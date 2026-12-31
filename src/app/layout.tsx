import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { getSiteConfig } from "@/lib/site-config";
import { getFaviconMetadata } from "@/lib/favicon";
import { getAbsoluteUrl, getSiteUrl } from "@/lib/site-url";
import SplashIntro from "@/components/SplashIntro";

// Fontes no projeto: a build não depende do Google Fonts.
const poppins = localFont({
  src: [
    { path: "../fonts/poppins-latin-400-normal.woff2", weight: "400" },
    { path: "../fonts/poppins-latin-500-normal.woff2", weight: "500" },
    { path: "../fonts/poppins-latin-600-normal.woff2", weight: "600" },
    { path: "../fonts/poppins-latin-700-normal.woff2", weight: "700" },
  ],
  variable: "--font-poppins",
  display: "swap",
});

const redHatDisplay = localFont({
  src: "../fonts/red-hat-display-latin-wght-normal.woff2",
  weight: "300 900",
  variable: "--font-red-hat",
  display: "swap",
});

const montserrat = localFont({
  src: "../fonts/montserrat-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-montserrat",
  display: "swap",
});

const roboto = localFont({
  src: "../fonts/roboto-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-roboto",
  display: "swap",
});

function themeFontStack(name: string, role: "heading" | "body"): string {
  const n = name.toLowerCase();
  if (n.includes("poppins")) return "var(--font-poppins), 'Poppins', sans-serif";
  if (n.includes("red hat") || n.includes("redhat")) {
    return "var(--font-red-hat), 'Red Hat Display', sans-serif";
  }
  if (n.includes("roboto")) return "var(--font-roboto), Roboto, sans-serif";
  if (role === "heading") return "var(--font-poppins), 'Poppins', sans-serif";
  return "var(--font-red-hat), 'Red Hat Display', sans-serif";
}

/** Cache curto; invalidado no admin via revalidatePath/revalidateTag. */
export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfig();
  const siteName = config.site.title;
  const description = config.site.description;
  const image = getAbsoluteUrl(config.images.heroPhoto || "/uploads/favicon-192.png");

  return {
    metadataBase: new URL(getSiteUrl()),
    title: {
      default: siteName,
      template: `%s | ${siteName}`,
    },
    description,
    icons: getFaviconMetadata(),
    openGraph: {
      type: "website",
      locale: "pt_BR",
      siteName,
      title: siteName,
      description,
      images: [{ url: image, alt: siteName }],
    },
    twitter: {
      card: "summary_large_image",
      title: siteName,
      description,
      images: [image],
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const config = await getSiteConfig();
  const themeVars = Object.entries({
    "--color-primary": config.theme.primary,
    "--color-secondary": config.theme.secondary,
    "--color-accent": config.theme.accent,
    "--color-text": config.theme.text,
    "--color-text-light": config.theme.textLight,
    "--color-background": config.theme.background,
    "--color-hero-start": config.theme.heroGradientStart,
    "--color-hero-end": config.theme.heroGradientEnd,
    "--color-footer": config.theme.footerBg,
    "--font-heading": themeFontStack(config.theme.fontHeading, "heading"),
    "--font-body": themeFontStack(config.theme.fontBody, "body"),
  })
    .map(([k, v]) => `${k}: ${v}`)
    .join("; ");

  return (
    <html
      lang="pt-BR"
      className={`${poppins.variable} ${redHatDisplay.variable} ${roboto.variable} ${montserrat.variable}`}
    >
      <head>
        <style dangerouslySetInnerHTML={{ __html: `:root { ${themeVars} }` }} />
      </head>
      <body>
        <SplashIntro />
        {children}
      </body>
    </html>
  );
}
