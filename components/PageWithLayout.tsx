import { Suspense } from "react";
import type { Data } from "@puckeditor/core";
import { Render } from "@puckeditor/core/rsc";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { getLayoutRender } from "@/lib/layouts/queries";
import { getNavItems } from "@/lib/navigation/queries";
import {
  layoutPuckConfig,
  type LayoutPuckBlocks,
} from "@/lib/puck/layout-config";

export default async function PageWithLayout({
  layoutId,
  children,
}: {
  layoutId?: number | null;
  children: React.ReactNode;
}) {
  const [layout, navItems] = await Promise.all([
    getLayoutRender(layoutId),
    getNavItems(),
  ]);

  if (layout) {
    return (
      <div className="flex flex-1 flex-col">
        <Render
          config={layoutPuckConfig}
          data={layout.data as Data<LayoutPuckBlocks>}
          metadata={{ navItems, pageContent: children }}
        />
      </div>
    );
  }

  return (
    <>
      <Suspense fallback={<div aria-hidden className="h-[64px]" />}>
        <Navbar items={navItems} />
      </Suspense>
      <main className="flex flex-1 flex-col">{children}</main>
      <Footer />
    </>
  );
}
