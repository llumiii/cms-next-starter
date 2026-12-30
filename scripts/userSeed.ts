// scripts/userSeed.ts
import "dotenv/config";
import { db } from "@/db";
import { users } from "@/db/schema";
import { hashPassword } from "@/lib/auth/password";

async function main() {
  await db.insert(users).values({
    nik: "25060122",
    name: "RASYA FERNANDO",
    passwordHash: await hashPassword("admin@profile"),
  });
  console.log("Seed selesai");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});