export type TableType = "standard" | "premium" | "double";

export type ApplicationStatus =
  | "approved"
  | "in-review"
  | "waitlist"
  | "declined";

/** What a show card displays: an application's status, or "open" to apply. */
export type ShowStatus = ApplicationStatus | "open";

export type NotifyChannel = "Email" | "SMS" | "WhatsApp";

export interface Show {
  slug: string;
  /** Short name used on the sticker, e.g. "The Gong". */
  region: string;
  name: string;
  /** ISO dates (YYYY-MM-DD). endDate is omitted for one-day shows. */
  startDate: string;
  endDate?: string;
  venue: string;
  /** Prices in cents, including GST. */
  prices: Record<TableType, number>;
  applicationsOpen: boolean;
  note?: string;
}

export interface Application {
  showSlug: string;
  status: ApplicationStatus;
  tableCount: number;
  tableType: TableType | "any";
  categories: string[];
  notifyBy: NotifyChannel;
  /** ISO dates. */
  submittedOn?: string;
  decidedOn?: string;
  waitlistPosition?: number;
}

export interface VendorProfile {
  businessName: string;
  contactName: string;
  phone: string;
  email: string;
  state: string;
  categories: string[];
  isReturning: boolean;
}

export interface VendorNotification {
  id: string;
  kind: "approved" | "waitlist" | "declined" | "received";
  title: string;
  body: string;
  meta: string;
  href: string;
  read: boolean;
}

export interface AdminNotification extends Omit<VendorNotification, "kind"> {
  kind: "new-application" | "new-account";
}

export type AppNotification = VendorNotification | AdminNotification;

export interface FloorTable {
  id: string;
  type: TableType;
  taken: boolean;
}

export interface FloorRow {
  label: string;
  /** Tables on each side of the centre aisle. */
  left: FloorTable[];
  right: FloorTable[];
}
