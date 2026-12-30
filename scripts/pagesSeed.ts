import "dotenv/config";
import { db } from "@/db";
import { sitePages } from "@/db/schema";

const INITIAL_PAGES: { path: string; title: string }[] = [
  { path: "/", title: "Home" },
];

async function main() {
  for (const page of INITIAL_PAGES) {
    await db
      .insert(sitePages)
      .values({
        path: page.path,
        title: page.title,
        mode: "default",
      })
      .onDuplicateKeyUpdate({
        set: { path: page.path },
      });
  }

  console.log(`Seed site_pages selesai (${INITIAL_PAGES.length} halaman).`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
