import type { Metadata, Viewport } from "next";
import "./../globals.css";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Sitcomasia - Investing in Tomorrow",
  description: "Deskripsi project",
  icons: {
    icon: "/media/logo/sitcomicon-sq.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
    return (
		<div className="min-h-screen bg-zinc-50 relative">

			<Suspense fallback={null}>
				{/* <div
					className="absolute inset-0 pointer-events-none bg-[linear-gradient(to_right,theme(colors.zinc.200)_1px,transparent_1px),linear-gradient(to_bottom,theme(colors.zinc.200)_1px,transparent_1px)] [background-size:36px_36px]"
					style={{
						maskImage: 'radial-gradient(ellipse at center, black 40%, transparent 95%)',
					}}
				/> */}
			</Suspense>
			{children}
		</div>

    );
}