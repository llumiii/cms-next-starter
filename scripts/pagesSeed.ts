import "dotenv/config";
import { db } from "@/db";
import { siteLayouts, sitePages } from "@/db/schema";
import { DEFAULT_LAYOUT_PUCK_DATA } from "@/lib/layouts/admin-queries";

const INITIAL_PAGES: { path: string; title: string }[] = [
  { path: "/", title: "Home" },
];

async function main() {
  await db
    .insert(siteLayouts)
    .values({
      name: "Default Layout",
      slug: "default",
      isDefault: true,
      data: DEFAULT_LAYOUT_PUCK_DATA as unknown as Record<string, unknown>,
      publishedData: DEFAULT_LAYOUT_PUCK_DATA as unknown as Record<string, unknown>,
      publishedAt: new Date(),
    })
    .onDuplicateKeyUpdate({
      set: { slug: "default" },
    });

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

  console.log(`Seed selesai: Default Layout + ${INITIAL_PAGES.length} halaman.`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
