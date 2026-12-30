import type { Metadata } from "next";
import DefaultPlainPage from "@/components/DefaultPlainPage";
import PageOrDefault from "@/components/PageOrDefault";
import { getDynamicPage } from "@/lib/pages/queries";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getDynamicPage("/");
  return {
    title: page?.title?.trim() || "Home",
  };
}

export default function Page() {
  return (
    <PageOrDefault path="/">
      <DefaultPlainPage title="Home" />
    </PageOrDefault>
  );
}
