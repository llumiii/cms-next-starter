import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/dal";
import { CHANGE_PASSWORD_PATH } from "@/lib/auth/constants";
import { getNavItems } from "@/lib/navigation/queries";
import { getSitePageById } from "@/lib/pages/admin-queries";
import PageEditor from "./PageEditor";

export const metadata: Metadata = {
  title: "Edit Halaman — Sitcomasia CMS",
  robots: {
    index: false,
    follow: false,
  },
};

type Params = Promise<{ id: string }>;

async function EditorLoader({ params }: { params: Params }) {
  const user = await requireUser();
  if (!user.passwordChanged) redirect(CHANGE_PASSWORD_PATH);

  const { id: rawId } = await params;
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    notFound();
  }

  const [page, navItems] = await Promise.all([
    getSitePageById(id),
    getNavItems(),
  ]);
  if (!page) {
    notFound();
  }

  return (
    <PageEditor
      pageId={page.id}
      title={page.title}
      path={page.path}
      initialData={page.initialData}
      navItems={navItems}
    />
  );
}

export default function PageEditRoute({ params }: { params: Params }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-zinc-50 text-xs text-zinc-500">
          Memuat editor...
        </div>
      }
    >
      <EditorLoader params={params} />
    </Suspense>
  );
}
