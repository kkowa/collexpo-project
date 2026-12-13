import "./load-env";
import { floorTables, shows } from "./schema";

// Adds the 2027 shows and their floor plans from the Figma file. Rows that
// already exist are left alone, so it's safe to run again.
//
// The design gives a full price list and floor plan for one show each, so the
// other premium and double prices, and the shared layout, are placeholders.

const SHOWS: (typeof shows.$inferInsert)[] = [
  {
    slug: "sydney",
    region: "Sydney",
    name: "Sydney Collexpo",
    startDate: "2027-01-23",
    endDate: "2027-01-24",
    venue: "ICC Sydney, Hall 4",
    standardPrice: 36000,
    premiumPrice: 48000,
    doublePrice: 64000,
    applicationsOpen: true,
  },
  {
    slug: "the-gong",
    region: "The Gong",
    name: "The Gong Collexpo",
    startDate: "2027-02-20",
    venue: "Wollongong University Hall",
    standardPrice: 20000,
    premiumPrice: 32000,
    doublePrice: 36000,
    applicationsOpen: true,
    note: "Returning vendors first until 15 Nov, then open to all",
  },
  {
    slug: "shire",
    region: "Shire",
    name: "Shire Collexpo",
    startDate: "2027-03-20",
    venue: "Sutherland Entertainment Centre",
    standardPrice: 22000,
    premiumPrice: 34000,
    doublePrice: 40000,
  },
  {
    slug: "hobart",
    region: "Hobart",
    name: "Hobart Collexpo",
    startDate: "2027-04-17",
    venue: "Hobart Function & Conference Centre",
    standardPrice: 20000,
    premiumPrice: 32000,
    doublePrice: 36000,
  },
  {
    slug: "newcastle",
    region: "Newcastle",
    name: "Newcastle Collexpo",
    startDate: "2027-05-15",
    venue: "Newcastle Entertainment Centre",
    standardPrice: 24000,
    premiumPrice: 36000,
    doublePrice: 44000,
  },
];

const ROWS = [
  { row: "A", type: "premium", count: 10, booked: [3, 4] },
  { row: "B", type: "standard", count: 14, booked: [2, 9, 10] },
  { row: "C", type: "standard", count: 14, booked: [5, 6, 11] },
  { row: "D", type: "standard", count: 14, booked: [1, 7, 8, 12] },
  { row: "E", type: "double", count: 6, booked: [2, 5] },
] as const;

const TABLES = SHOWS.flatMap(({ slug }) =>
  ROWS.flatMap(({ row, type, count, booked }) =>
    Array.from({ length: count }, (_, index) => ({
      showSlug: slug,
      row,
      number: index + 1,
      type,
      leftOfAisle: index < count / 2,
      booked: (booked as readonly number[]).includes(index + 1),
    })),
  ),
);

async function seed() {
  // Imported here because it needs the variables loaded above.
  const { db } = await import("./index");
  await db.transaction(async (tx) => {
    await tx.insert(shows).values(SHOWS).onConflictDoNothing();
    await tx.insert(floorTables).values(TABLES).onConflictDoNothing();
  });
  await db.$client.end();
  console.log(`Seeded ${SHOWS.length} shows and ${TABLES.length} tables.`);
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
