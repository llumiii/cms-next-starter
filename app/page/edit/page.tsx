import { Suspense } from "react";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/dal";

async function EditRedirect() {
  await requireUser();
  redirect("/admin/pages");
  return null;
}

export default function PageEditIndex() {
  return (
    <Suspense fallback={null}>
      <EditRedirect />
    </Suspense>
  );
}
