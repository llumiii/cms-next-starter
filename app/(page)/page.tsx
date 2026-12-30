import DefaultPlainPage from "@/components/DefaultPlainPage";
import PageOrDefault from "@/components/PageOrDefault";

export default function Page() {
  return (
    <PageOrDefault path="/">
      <DefaultPlainPage title="Home" />
    </PageOrDefault>
  );
}
