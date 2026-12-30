import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { AppToaster } from "@/components/ui/toaster";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// AUD-13: metadata-base com OpenGraph/Twitter. `metadataBase` faz o Next resolver
// as URLs relativas (imagem OG, canonical) contra a origem real; NEXT_PUBLIC_SITE_URL
// cobre um domínio próprio sem tocar no código.
const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://manutflow.vercel.app").replace(/\/+$/, "");
const ogImageUrl = new URL("/og-image.png", siteUrl).toString();
const ogTitle = "ManutFlow — Gestão de Equipamentos e Ordens de Manutenção";
const ogDescription =
  "CMMS para controle de ativos, ordens de serviço preventivas e corretivas, SLAs dinâmicos e auditoria de eventos.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: ogTitle,
    template: "%s · ManutFlow",
  },
  description: ogDescription,
  applicationName: "ManutFlow",
  keywords: ["CMMS", "manutenção industrial", "ordem de serviço", "gestão de ativos", "SLA"],
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "ManutFlow",
    title: ogTitle,
    description: ogDescription,
    url: siteUrl,
    images: [
      {
        url: ogImageUrl,
        width: 1200,
        height: 630,
        alt: ogTitle,
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: ogTitle,
    description: ogDescription,
    images: [
      {
        url: ogImageUrl,
        alt: ogTitle,
      },
    ],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground transition-colors duration-200">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <AppToaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
