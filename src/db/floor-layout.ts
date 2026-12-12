import type { floorTables } from "./schema";

/** The floor plan every show starts with: rows front to back, aisle down the middle. */
export const FLOOR_LAYOUT = [
  { row: "A", type: "premium", count: 10 },
  { row: "B", type: "standard", count: 14 },
  { row: "C", type: "standard", count: 14 },
  { row: "D", type: "standard", count: 14 },
  { row: "E", type: "double", count: 6 },
] as const;

/** A show's tables in the standard layout. `booked` lists tables set aside, by row. */
export function layoutTables(
  showSlug: string,
  booked: Partial<Record<string, readonly number[]>> = {},
): (typeof floorTables.$inferInsert)[] {
  return FLOOR_LAYOUT.flatMap(({ row, type, count }) =>
    Array.from({ length: count }, (_, index) => ({
      showSlug,
      row,
      number: index + 1,
      type,
      leftOfAisle: index < count / 2,
      booked: booked[row]?.includes(index + 1) ?? false,
    })),
  );
}
