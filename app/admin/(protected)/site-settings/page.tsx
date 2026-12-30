import { Suspense } from "react";
import { requireUser } from "@/lib/auth/dal";
import { getSiteSettings } from "@/lib/settings/queries";
import SiteSettingsForm from "./SiteSettingsForm";

async function SiteSettingsContent() {
  await requireUser();
  const settings = await getSiteSettings();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-[#071437] sm:text-2xl">
          Site Settings
        </h1>
        <p className="mt-1 text-xs text-[#5f6b7d]">
          Atur favicon dan default page title yang tampil di tab browser pada seluruh halaman website.
        </p>
      </div>

      <SiteSettingsForm initialSettings={settings} />
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <SiteSettingsContent />
    </Suspense>
  );
}
