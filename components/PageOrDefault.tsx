import type { Data } from "@puckeditor/core";
import { Render } from "@puckeditor/core/rsc";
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
  const custom = await getPageRender(path);
  if (custom) {
    const navItems = await getNavItems();
    return (
      <div className="relative flex w-full flex-col">
        <Render
          config={puckConfig}
          data={custom.data as Data<PuckBlocks>}
          metadata={{ navItems }}
        />
      </div>
    );
  }

  return <>{children}</>;
}
