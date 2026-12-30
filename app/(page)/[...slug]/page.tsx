import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Data } from "@puckeditor/core";
import { Render } from "@puckeditor/core/rsc";
import DefaultPlainPage from "@/components/DefaultPlainPage";
import PageWithLayout from "@/components/PageWithLayout";
import { getNavItems } from "@/lib/navigation/queries";
import { getDynamicPage } from "@/lib/pages/queries";
import { normalizePagePath } from "@/lib/pages/constants";
import { puckConfig, type PuckBlocks } from "@/lib/puck/config";

type Params = Promise<{ slug: string[] }>;

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  const pagePath = normalizePagePath(`/${slug.join("/")}`);
  const page = await getDynamicPage(pagePath);

  if (!page) {
    return {};
  }

  return {
    title: page.title,
  };
}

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
      <PageWithLayout layoutId={page.layoutId}>
        <div className="relative flex w-full flex-col">
          <Render
            config={puckConfig}
            data={page.publishedData as Data<PuckBlocks>}
            metadata={{ navItems }}
          />
        </div>
      </PageWithLayout>
    );
  }

  return (
    <PageWithLayout layoutId={page.layoutId}>
      <DefaultPlainPage title={page.title} />
    </PageWithLayout>
  );
}

export default function DynamicSitePage({ params }: { params: Params }) {
  return (
    <Suspense fallback={null}>
      <DynamicPageContent params={params} />
    </Suspense>
  );
}
