import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

function createDb() {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error("DATABASE_URL is not set");
  }

  const client = postgres(connectionString, { prepare: false });
  return drizzle(client, { schema });
}

export type Db = ReturnType<typeof createDb>;

const globalForDb = globalThis as typeof globalThis & {
  __gymTrackerDb?: Db;
};

export function getDb(): Db {
  if (!globalForDb.__gymTrackerDb) {
    globalForDb.__gymTrackerDb = createDb();
  }
  return globalForDb.__gymTrackerDb;
}
