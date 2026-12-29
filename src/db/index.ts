import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "./schema";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.warn("DATABASE_URL is not set. Database queries will fail until configured.");
}

export const pool = mysql.createPool({
  uri: databaseUrl ?? "",
});

export const db = drizzle(pool, { schema, mode: "default" });
