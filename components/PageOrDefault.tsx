import type { Data } from "@puckeditor/core";
import { Render } from "@puckeditor/core/rsc";
import PageWithLayout from "@/components/PageWithLayout";
import { getNavItems } from "@/lib/navigation/queries";
import { getPageRender } from "@/lib/pages/queries";
import { puckConfig, type PuckBlocks } from "@/lib/puck/config";

export default async function PageOrDefault({
  path,
  children,
}: {
  path: string;
  children: React.ReactNode;
}) {
  const { data, layoutId } = await getPageRender(path);

  if (data) {
    const navItems = await getNavItems();
    return (
      <PageWithLayout layoutId={layoutId}>
        <div className="relative flex w-full flex-col">
          <Render
            config={puckConfig}
            data={data as Data<PuckBlocks>}
            metadata={{ navItems }}
          />
        </div>
      </PageWithLayout>
    );
  }

  return <PageWithLayout layoutId={layoutId}>{children}</PageWithLayout>;
}
