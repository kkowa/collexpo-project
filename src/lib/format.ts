import type { Application, Show, TableType } from "@/types";

export const TABLE_TYPE_LABELS: Record<TableType, string> = {
  standard: "Standard",
  premium: "Premium end-cap",
  double: "Double booth",
};

export function formatPrice(cents: number) {
  return new Intl.NumberFormat("en-AU", {
    style: "currency",
    currency: "AUD",
  }).format(cents / 100);
}

/** Australian GST is one eleventh of a GST-inclusive price. */
export function gstIncluded(cents: number) {
  return Math.round(cents / 11);
}

const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");

/** "2026-11-02" becomes "2 Nov", or "2 Nov 2026" with the year. */
export function formatDate(iso: string, withYear = false) {
  const [year, month, day] = iso.split("-").map(Number);
  const date = `${day} ${MONTHS[month - 1]}`;
  return withYear ? `${date} ${year}` : date;
}

export function formatShowDates({
  startDate,
  endDate,
}: Pick<Show, "startDate" | "endDate">) {
  if (!endDate) return formatDate(startDate, true);
  const sameMonth = startDate.slice(0, 7) === endDate.slice(0, 7);
  const start = sameMonth
    ? String(Number(startDate.slice(8)))
    : formatDate(startDate);
  return `${start}-${formatDate(endDate, true)}`;
}

export function pluralTables(count: number) {
  return `${count} ${count === 1 ? "table" : "tables"}`;
}

export function summariseApplication(application: Application) {
  const type =
    application.tableType === "any"
      ? "No preference"
      : TABLE_TYPE_LABELS[application.tableType];
  return [
    pluralTables(application.tableCount),
    type,
    application.categories.join(", "),
  ]
    .filter(Boolean)
    .join(" · ");
}

/** The calendar date in Sydney, as YYYY-MM-DD. */
export function toIsoDate(date: Date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Australia/Sydney",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}
