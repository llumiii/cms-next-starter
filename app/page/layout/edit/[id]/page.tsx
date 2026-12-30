import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/dal";
import { CHANGE_PASSWORD_PATH } from "@/lib/auth/constants";
import { getNavItems } from "@/lib/navigation/queries";
import { getSiteLayoutById } from "@/lib/layouts/admin-queries";
import LayoutEditor from "./LayoutEditor";

export const metadata: Metadata = {
  title: "Edit Layout — CMS Starter",
  robots: {
    index: false,
    follow: false,
  },
};

type Params = Promise<{ id: string }>;

async function LayoutEditorLoader({ params }: { params: Params }) {
  const user = await requireUser();
  if (!user.passwordChanged) redirect(CHANGE_PASSWORD_PATH);

  const { id: rawId } = await params;
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    notFound();
  }

  const [layout, navItems] = await Promise.all([
    getSiteLayoutById(id),
    getNavItems(),
  ]);
  if (!layout) {
    notFound();
  }

  return (
    <LayoutEditor
      layoutId={layout.id}
      name={layout.name}
      slug={layout.slug}
      initialData={layout.initialData}
      navItems={navItems}
    />
  );
}

export default function LayoutEditRoute({ params }: { params: Params }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-zinc-50 text-xs text-zinc-500">
          Memuat editor layout...
        </div>
      }
    >
      <LayoutEditorLoader params={params} />
    </Suspense>
  );
}
