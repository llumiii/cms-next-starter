// db/index.ts
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "./schema";

// di dev, hot reload membuat modul ini dieksekusi berulang;
// simpan pool di globalThis supaya koneksi tidak menumpuk
const globalForDb = globalThis as unknown as { pool?: mysql.Pool };
const pool = globalForDb.pool ?? mysql.createPool(process.env.DATABASE_URL!);
if (process.env.NODE_ENV !== "production") globalForDb.pool = pool;

export const db = drizzle(pool, { schema, mode: "default" });