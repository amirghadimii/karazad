import { sql, type SQL } from "drizzle-orm";
import type { AnySQLiteColumn } from "drizzle-orm/sqlite-core";

export const MAX_SEARCH_QUERY_CHARS = 100;
const D1_MAX_LIKE_PATTERN_BYTES = 50;

export function normalizeSearchQuery(raw?: string | null): string {
  return (raw ?? "").trim().slice(0, MAX_SEARCH_QUERY_CHARS);
}

export function escapeLikePattern(value: string): string {
  return value.replace(/[\\%_]/g, "\\$&");
}

/**
 * Builds a safe SQLite/D1 substring match for `column` against `rawQuery`.
 * Uses `LIKE '%...%' ESCAPE '\'` when the UTF-8 pattern fits within D1's
 * 50-byte SQLITE_MAX_LIKE_PATTERN_LENGTH limit, and falls back to
 * `instr(lower(col), lower(q)) > 0` for longer queries so D1 never throws
 * `SQLITE_ERROR: LIKE or GLOB pattern too complex`.
 */
export function buildSafeContainsFilter(
  column: AnySQLiteColumn,
  rawQuery: string
): SQL {
  const q = normalizeSearchQuery(rawQuery);
  const escaped = escapeLikePattern(q);
  const pattern = `%${escaped}%`;
  const byteLength = new TextEncoder().encode(pattern).length;

  if (byteLength <= D1_MAX_LIKE_PATTERN_BYTES) {
    return sql`${column} LIKE ${pattern} ESCAPE '\\'`;
  }
  return sql`instr(lower(${column}), lower(${q})) > 0`;
}
