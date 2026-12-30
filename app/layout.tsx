import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Poppins } from "next/font/google";
import "./globals.css";
import { Suspense } from "react";
import TrackVisit from "@/components/TrackVisit";
import { getSiteSettings } from "@/lib/settings/queries";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();

  return {
    title: {
      default: settings.defaultPageTitle,
      template: `%s - ${settings.defaultPageTitle}`,
    },
    description: "Next.js + Puck Visual CMS Starter",
    ...(settings.faviconUrl
      ? {
          icons: {
            icon: settings.faviconUrl,
            shortcut: settings.faviconUrl,
            apple: settings.faviconUrl,
          },
        }
      : {}),
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} ${poppins.variable} h-full antialiased`}
    >
      <body className="min-h-dvh flex flex-col bg-zinc-100 font-sans text-zinc-900 overflow-x-hidden">
        <main className="flex-1 flex flex-col">{children}</main>
        <Suspense fallback={null}>
          <TrackVisit/>
        </Suspense>
      </body>
    </html>
  );
}