import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Data } from "@puckeditor/core";
import { Render } from "@puckeditor/core/rsc";
import DefaultPlainPage from "@/components/DefaultPlainPage";
import { getNavItems } from "@/lib/navigation/queries";
import { getDynamicPage } from "@/lib/pages/queries";
import { normalizePagePath } from "@/lib/pages/constants";
import { puckConfig, type PuckBlocks } from "@/lib/puck/config";

type Params = Promise<{ slug: string[] }>;

async function DynamicPageContent({ params }: { params: Params }) {
  const { slug } = await params;
  const pagePath = normalizePagePath(`/${slug.join("/")}`);
  const page = await getDynamicPage(pagePath);

  if (!page) {
    notFound();
  }

  if (page.mode === "custom" && page.publishedData) {
    const navItems = await getNavItems();
    return (
      <div className="relative flex w-full flex-col">
        <Render
          config={puckConfig}
          data={page.publishedData as Data<PuckBlocks>}
          metadata={{ navItems }}
        />
      </div>
    );
  }

  return <DefaultPlainPage title={page.title} />;
}

export default function DynamicSitePage({ params }: { params: Params }) {
  return (
    <Suspense fallback={null}>
      <DynamicPageContent params={params} />
    </Suspense>
  );
}
