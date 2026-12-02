import { drizzle } from "drizzle-orm/d1";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import * as schema from "./schema";

export async function getDb() {
  const { env } = await getCloudflareContext({ async: true });
  const d1 = (env as unknown as { d1: Parameters<typeof drizzle>[0] }).d1;
  if (!d1) {
    throw new Error("D1 binding 'd1' is not available in this runtime.");
  }
  return drizzle(d1, { schema });
}
