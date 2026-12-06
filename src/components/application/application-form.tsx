"use client";

import { useState } from "react";
import type { Application, NotifyChannel, Show, VendorProfile } from "@/types";
import { BackLink } from "@/components/ui/back-link";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChipGroup } from "@/components/ui/chip-group";
import { TextAreaField, TextField } from "@/components/ui/text-field";
import { ApplicationStatusView } from "./application-status-view";
import { ShowPriceCard } from "./show-price-card";
import { TableCounter } from "./table-counter";

const TABLE_TYPES: { value: Application["tableType"]; label: string }[] = [
  { value: "standard", label: "Standard" },
  { value: "premium", label: "Premium end-cap" },
  { value: "double", label: "Double booth" },
  { value: "any", label: "No preference" },
];

const CATEGORIES = [
  "Pokémon",
  "Yu-Gi-Oh!",
  "One Piece",
  "Lorcana",
  "Other TCG",
  "Singles",
  "Sealed product",
  "Graded slabs",
  "Japanese imports",
  "Vintage",
  "Accessories",
  "Sports cards",
].map((name) => ({ value: name, label: name }));

const POWER: { value: "no" | "yes"; label: string }[] = [
  { value: "no", label: "No" },
  { value: "yes", label: "Yes" },
];

const CHANNELS: { value: NotifyChannel; label: string }[] = [
  { value: "Email", label: "Email" },
  { value: "SMS", label: "SMS" },
  { value: "WhatsApp", label: "WhatsApp" },
];

export function ApplicationForm({
  show,
  vendor,
}: {
  show: Show;
  vendor: VendorProfile;
}) {
  const [tableCount, setTableCount] = useState(1);
  const [tableType, setTableType] =
    useState<Application["tableType"]>("standard");
  const [categories, setCategories] = useState<string[]>([]);
  const [power, setPower] = useState<"no" | "yes">("no");
  const [notifyBy, setNotifyBy] = useState<NotifyChannel>("Email");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState<Application | null>(null);

  // TODO: save through a Server Action once PostgreSQL is set up. Until then
  // the confirmation is shown here and is lost when the page reloads.
  function submit() {
    if (categories.length === 0) {
      setError("Choose at least one thing you're bringing.");
      return;
    }
    setSubmitted({
      showSlug: show.slug,
      status: "in-review",
      tableCount,
      tableType,
      categories,
      notifyBy,
    });
    window.scrollTo({ top: 0 });
  }

  if (submitted) {
    return <ApplicationStatusView show={show} application={submitted} />;
  }

  return (
    <main className="mx-auto w-full max-w-[1148px] flex-1 px-6 pt-8 pb-22 lg:pt-15">
      <BackLink href="/shows">All shows</BackLink>
      <div className="mt-4 grid items-start gap-8 lg:grid-cols-[minmax(0,415fr)_minmax(0,653fr)]">
        <ShowPriceCard show={show} />
        <div>
          <h1 className="type-heading text-h1 lg:text-display-l">
            Apply for a table
          </h1>
          <p className="mt-2">
            Your vendor profile is attached. Add a few details for this show and
            we&apos;ll review your application.
          </p>
          <div className="mt-6 space-y-6">
            <Card className="flex flex-col items-start justify-between gap-3 p-5 sm:flex-row lg:px-6">
              <div>
                <p className="type-label text-label-s font-bold text-fg-secondary">
                  Attached from your profile
                </p>
                <p className="mt-1.5 font-semibold">{vendor.businessName}</p>
                <p className="mt-1 text-body-s text-fg-secondary">
                  {vendor.contactName} · {vendor.phone} · {vendor.email}
                </p>
                {vendor.isReturning && (
                  <p className="type-label mt-2 inline-block rounded-sm bg-info px-2 py-1 text-label-s text-page">
                    Returning vendor · First access
                  </p>
                )}
              </div>
              <ButtonLink href="/bookings" variant="secondary" size="sm">
                Edit profile
              </ButtonLink>
            </Card>
            <Card className="p-6 lg:p-8">
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  submit();
                }}
                className="space-y-6"
              >
                <TableCounter value={tableCount} onChange={setTableCount} />
                <ChipGroup
                  legend="Preferred table type"
                  name="tableType"
                  options={TABLE_TYPES}
                  selected={[tableType]}
                  onChange={([value]) => setTableType(value)}
                />
                <div>
                  <ChipGroup
                    legend="What are you bringing?"
                    name="categories"
                    options={CATEGORIES}
                    selected={categories}
                    onChange={(value) => {
                      setCategories(value);
                      setError("");
                    }}
                    multiple
                  />
                  <p role="alert" className="text-body-s text-highlight">
                    {error}
                  </p>
                </div>
                <div className="grid gap-6 sm:grid-cols-2">
                  <ChipGroup
                    legend="Need power?"
                    name="power"
                    options={POWER}
                    selected={[power]}
                    onChange={([value]) => setPower(value)}
                  />
                  <TextField
                    label="Want to be near another vendor?"
                    name="nearVendor"
                    placeholder="Business name (optional)"
                  />
                </div>
                <TextAreaField
                  label="Anything else we should know?"
                  name="notes"
                  placeholder="e.g. Bringing a lit display cabinet, need to bump in early"
                />
                <ChipGroup
                  legend="Tell me the decision by"
                  name="notifyBy"
                  options={CHANNELS}
                  selected={[notifyBy]}
                  onChange={([value]) => setNotifyBy(value)}
                />
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    name="terms"
                    required
                    className="mt-0.5 size-5.5 shrink-0 accent-white"
                  />
                  <span>
                    I agree to the vendor terms. Applying doesn&apos;t guarantee
                    a table, and I only pay if I&apos;m approved.
                  </span>
                </label>
                <Button type="submit">Send application →</Button>
              </form>
            </Card>
          </div>
        </div>
      </div>
    </main>
  );
}
