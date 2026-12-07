import type { FloorRow } from "@/types";

/**
 * Reads the `tables=B1,B3` query value. The URL can be edited, so unknown and
 * duplicate ids are dropped and the approved limit is applied.
 */
export function parseTableSelection(
  value: string | string[] | undefined,
  rows: FloorRow[],
  limit: number,
) {
  const ids = new Set(typeof value === "string" ? value.split(",") : []);
  const requested = rows
    .flatMap((row) => [...row.left, ...row.right])
    .filter((table) => ids.has(table.id));

  return {
    available: requested.filter((table) => !table.taken).slice(0, limit),
    taken: requested.filter((table) => table.taken),
  };
}
