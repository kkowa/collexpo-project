import type {
  Application,
  FloorRow,
  FloorTable,
  Show,
  TableType,
  VendorNotification,
  VendorProfile,
} from "@/types";

// Sample content from the Figma file. Only data.ts and session.ts read this.
// The design gives a full price list for The Gong only, so premium and double
// prices for the other shows are placeholders.

export const shows: Show[] = [
  {
    slug: "sydney",
    region: "Sydney",
    name: "Sydney Collexpo",
    startDate: "2027-01-23",
    endDate: "2027-01-24",
    venue: "ICC Sydney, Hall 4",
    prices: { standard: 36000, premium: 48000, double: 64000 },
    applicationsOpen: true,
  },
  {
    slug: "the-gong",
    region: "The Gong",
    name: "The Gong Collexpo",
    startDate: "2027-02-20",
    venue: "Wollongong University Hall",
    prices: { standard: 20000, premium: 32000, double: 36000 },
    applicationsOpen: true,
    note: "Returning vendors first until 15 Nov, then open to all",
  },
  {
    slug: "shire",
    region: "Shire",
    name: "Shire Collexpo",
    startDate: "2027-03-20",
    venue: "Sutherland Entertainment Centre",
    prices: { standard: 22000, premium: 34000, double: 40000 },
    applicationsOpen: false,
  },
  {
    slug: "hobart",
    region: "Hobart",
    name: "Hobart Collexpo",
    startDate: "2027-04-17",
    venue: "Hobart Function & Conference Centre",
    prices: { standard: 20000, premium: 32000, double: 36000 },
    applicationsOpen: false,
  },
  {
    slug: "newcastle",
    region: "Newcastle",
    name: "Newcastle Collexpo",
    startDate: "2027-05-15",
    venue: "Newcastle Entertainment Centre",
    prices: { standard: 24000, premium: 36000, double: 44000 },
    applicationsOpen: false,
  },
];

const request: Pick<
  Application,
  "tableCount" | "tableType" | "categories" | "notifyBy"
> = {
  tableCount: 2,
  tableType: "standard",
  categories: ["Pokémon", "Singles"],
  notifyBy: "Email",
};

export const applications: Application[] = [
  { ...request, showSlug: "sydney", status: "approved" },
  {
    ...request,
    showSlug: "shire",
    status: "in-review",
    submittedOn: "2026-10-28",
  },
  {
    ...request,
    showSlug: "hobart",
    status: "waitlist",
    waitlistPosition: 14,
  },
  {
    ...request,
    showSlug: "newcastle",
    status: "declined",
    decidedOn: "2026-11-02",
  },
];

export const vendor: VendorProfile = {
  businessName: "Pallet Town Cards",
  contactName: "Kat Kowalska",
  phone: "0412 345 678",
  email: "kat@example.com",
  state: "NSW",
  categories: ["Pokémon", "Singles", "Graded slabs"],
  isReturning: true,
};

export const notifications: VendorNotification[] = [
  {
    id: "sydney-approved",
    kind: "approved",
    title: "You're in: Sydney Collexpo",
    body: "Pick your tables and pay to lock in your spot.",
    meta: "2 days ago · also sent by email",
    href: "/shows/sydney/status",
    read: false,
  },
  {
    id: "newcastle-declined",
    kind: "declined",
    title: "Newcastle Collexpo decision",
    body: "We couldn't fit you in this time. Your profile stays saved.",
    meta: "2 Nov · also sent by email",
    href: "/shows/newcastle/status",
    read: true,
  },
  {
    id: "shire-received",
    kind: "received",
    title: "Application received: Shire",
    body: "We'll let you know once it's reviewed.",
    meta: "28 Oct · also sent by email",
    href: "/shows/shire/status",
    read: true,
  },
];

function tables(
  row: string,
  from: number,
  to: number,
  type: TableType,
  taken: number[],
): FloorTable[] {
  return Array.from({ length: to - from + 1 }, (_, i) => ({
    id: `${row}${from + i}`,
    type,
    taken: taken.includes(from + i),
  }));
}

function row(
  label: string,
  type: TableType,
  aisleAfter: number,
  count: number,
  taken: number[],
): FloorRow {
  return {
    label,
    left: tables(label, 1, aisleAfter, type, taken),
    right: tables(label, aisleAfter + 1, count, type, taken),
  };
}

export const floorPlan: FloorRow[] = [
  row("A", "premium", 5, 10, [3, 4]),
  row("B", "standard", 7, 14, [2, 9, 10]),
  row("C", "standard", 7, 14, [5, 6, 11]),
  row("D", "standard", 7, 14, [1, 7, 8, 12]),
  row("E", "double", 3, 6, [2, 5]),
];
