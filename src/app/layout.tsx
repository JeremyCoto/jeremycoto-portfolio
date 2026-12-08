import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Inter } from "next/font/google";

import { Providers } from "@/app/providers";
import { Layout } from "@/components/layout";
import { SITE } from "@/content/site";
import { SITE_URL } from "@/lib/site-url";
import { THEME_COLORS } from "@/lib/theme-color";

import "@/styles/tailwind.css";

// opsz: el corte «display» de Inter 4 que usa Linear en sus títulos; solo se activa con .type-linear (ver tailwind.css)
const inter = Inter({ subsets: ["latin"], axes: ["opsz"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { template: `%s - ${SITE.name}`, default: SITE.title },
  description: SITE.description,
  openGraph: {
    title: SITE.title,
    description: SITE.description,
    url: "/",
    siteName: SITE.name,
    locale: "en_US",
    type: "website",
  },
};

/** Color de la ventana antes de que cargue JavaScript: sigue al sistema; luego ThemeColorSync usa el tema elegido. */
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: THEME_COLORS.light },
    { media: "(prefers-color-scheme: dark)", color: THEME_COLORS.dark },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${inter.className} ${inter.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="flex h-full bg-white dark:bg-black">
        <Providers>
          <div className="flex w-full">
            <Layout>{children}</Layout>
          </div>
        </Providers>
      </body>
    </html>
  );
}
