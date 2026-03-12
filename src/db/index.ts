import "dotenv/config";
import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import * as schema from "@/db/schema";

const sqlite = new Database(process.env.DB_FILE_NAME!);
const db = drizzle({ client: sqlite, schema });

export { db };
