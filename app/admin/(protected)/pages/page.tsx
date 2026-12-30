import { Suspense } from "react";
import { requireUser } from "@/lib/auth/dal";
import { getAdminNavTree } from "@/lib/navigation/admin-queries";
import { listSitePages } from "@/lib/pages/admin-queries";
import PagesTabs from "./PagesTabs";

async function PagesContent() {
  await requireUser();
  const [pages, navTree] = await Promise.all([
    listSitePages(),
    getAdminNavTree(),
  ]);

  return <PagesTabs pages={pages} navTree={navTree} />;
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <PagesContent />
    </Suspense>
  );
}
