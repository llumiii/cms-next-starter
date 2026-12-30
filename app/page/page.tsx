import { redirect } from "next/navigation";

export default function PageIndexRedirect() {
  redirect("/admin/pages");
}
