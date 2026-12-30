import { Suspense } from "react";
import { requireUser } from "@/lib/auth/dal";
import { listSiteLayouts } from "@/lib/layouts/admin-queries";
import { getAdminNavTree } from "@/lib/navigation/admin-queries";
import { listSitePages } from "@/lib/pages/admin-queries";
import PagesTabs from "./PagesTabs";

async function PagesContent() {
  await requireUser();
  const [pages, layouts, navTree] = await Promise.all([
    listSitePages(),
    listSiteLayouts(),
    getAdminNavTree(),
  ]);

  return <PagesTabs pages={pages} layouts={layouts} navTree={navTree} />;
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <PagesContent />
    </Suspense>
  );
}
