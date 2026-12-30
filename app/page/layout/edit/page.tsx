import { Suspense } from "react";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/dal";

async function LayoutEditRedirect() {
  await requireUser();
  redirect("/admin/pages");
  return null;
}

export default function LayoutEditIndex() {
  return (
    <Suspense fallback={null}>
      <LayoutEditRedirect />
    </Suspense>
  );
}
