"use client";

import { useState, useTransition } from "react";
import type { Application, NotifyChannel, Show, VendorProfile } from "@/types";
import { submitApplication } from "@/lib/actions";
import { CATEGORIES } from "@/lib/options";
import { BackLink } from "@/components/ui/back-link";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChipGroup } from "@/components/ui/chip-group";
import { TextAreaField, TextField } from "@/components/ui/text-field";
import { ShowPriceCard } from "./show-price-card";
import { TableCounter } from "./table-counter";
import { useShowLoading } from "@/lib/loading";

const TABLE_TYPES: { value: Application["tableType"]; label: string }[] = [
  { value: "standard", label: "Standard" },
  { value: "premium", label: "Premium end-cap" },
  { value: "double", label: "Double booth" },
  { value: "any", label: "No preference" },
];

const CATEGORY_OPTIONS = CATEGORIES.map((name) => ({
  value: name,
  label: name,
}));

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
  const [categories, setCategories] = useState<(typeof CATEGORIES)[number][]>([]);
  const [power, setPower] = useState<"no" | "yes">("no");
  const [notifyBy, setNotifyBy] = useState<NotifyChannel>("Email");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  useShowLoading(pending);

  function submit(form: FormData) {
    setError("");
    startTransition(async () => {
      // Redirects to the status page unless something needs fixing.
      const result = await submitApplication(show.slug, form);
      if (result) setError(result.error);
    });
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
              <ButtonLink
                href={`/profile?redirect_url=/shows/${show.slug}/apply`}
                variant="secondary"
                size="sm"
              >
                Edit profile
              </ButtonLink>
            </Card>
            <Card className="p-6 lg:p-8">
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  submit(new FormData(event.currentTarget));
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
                <ChipGroup
                  legend="What are you bringing?"
                  name="categories"
                  options={CATEGORY_OPTIONS}
                  selected={categories}
                  onChange={setCategories}
                  multiple
                />
                <div className="grid gap-6 sm:grid-cols-2">
                  <ChipGroup
                    legend="Need power?"
                    name="needsPower"
                    options={POWER}
                    selected={[power]}
                    onChange={([value]) => setPower(value)}
                  />
                  <TextField
                    label="Want to be near another vendor?"
                    name="nearVendor"
                    placeholder="Business name (optional)"
                    maxLength={100}
                  />
                </div>
                <TextAreaField
                  label="Anything else we should know?"
                  name="notes"
                  placeholder="e.g. Bringing a lit display cabinet, need to bump in early"
                  maxLength={1000}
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
                <p
                  role="alert"
                  className="text-body-s text-highlight empty:hidden"
                >
                  {error}
                </p>
                <Button type="submit" disabled={pending}>
                  Send application →
                </Button>
              </form>
            </Card>
          </div>
        </div>
      </div>
    </main>
  );
}
