"use client";

import { useState, useTransition } from "react";
import type { Show } from "@/types";
import { saveShow } from "@/lib/admin-actions";
import { useShowLoading } from "@/lib/loading";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TextField } from "@/components/ui/text-field";

/** "The Gong" becomes "the-gong". */
function toSlug(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

const toDollars = (cents?: number) =>
  cents === undefined ? undefined : (cents / 100).toFixed(2);

/** Without `show`, creates a new one. */
export function ShowForm({ show }: { show?: Show }) {
  const [slug, setSlug] = useState(show?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  useShowLoading(pending);

  return (
    <Card accent="keyline" className="p-6 lg:p-8">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          setError("");
          startTransition(async () => {
            // Goes back to the list unless something needs fixing.
            const result = await saveShow(show?.slug ?? null, form);
            if (result) setError(result.error);
          });
        }}
        className="space-y-6"
      >
        <div className="grid gap-6 sm:grid-cols-2">
          <TextField
            label="Show name"
            name="name"
            placeholder="Sydney Collexpo"
            defaultValue={show?.name}
            maxLength={100}
            required
          />
          <TextField
            label="Region"
            name="region"
            placeholder="Sydney"
            defaultValue={show?.region}
            maxLength={40}
            required
            onChange={(event) => {
              if (!show && !slugEdited) setSlug(toSlug(event.target.value));
            }}
          />
        </div>
        {show ? (
          <p className="text-body-s text-fg-secondary">
            Web address: /shows/{show.slug}. This can&apos;t change, as
            applications and tables are linked to it.
          </p>
        ) : (
          <div>
            <TextField
              label="Web address"
              name="slug"
              value={slug}
              onChange={(event) => {
                setSlugEdited(true);
                setSlug(event.target.value);
              }}
              maxLength={60}
              pattern="[a-z0-9]+(-[a-z0-9]+)*"
              title="Lowercase letters, numbers and single dashes"
              required
            />
            <p className="mt-2 text-body-s text-fg-secondary">
              /shows/{slug || "…"}. Fills in from the region. It can&apos;t
              be changed once the show is created.
            </p>
          </div>
        )}
        <div className="grid gap-6 sm:grid-cols-2">
          <TextField
            label="First day"
            name="startDate"
            type="date"
            defaultValue={show?.startDate}
            required
          />
          <TextField
            label="Last day (leave empty for one day)"
            name="endDate"
            type="date"
            defaultValue={show?.endDate}
          />
        </div>
        <TextField
          label="Venue"
          name="venue"
          placeholder="ICC Sydney, Hall 4"
          defaultValue={show?.venue}
          maxLength={150}
          required
        />
        <fieldset>
          <legend className="type-label mb-2 text-label-s font-bold text-fg-secondary">
            Table prices in dollars, including GST
          </legend>
          <div className="grid gap-6 sm:grid-cols-3">
            <TextField
              label="Standard"
              name="standardPrice"
              type="number"
              inputMode="decimal"
              min={0}
              max={100000}
              step={0.01}
              defaultValue={toDollars(show?.prices.standard)}
              required
            />
            <TextField
              label="Premium end-cap"
              name="premiumPrice"
              type="number"
              inputMode="decimal"
              min={0}
              max={100000}
              step={0.01}
              defaultValue={toDollars(show?.prices.premium)}
              required
            />
            <TextField
              label="Double booth"
              name="doublePrice"
              type="number"
              inputMode="decimal"
              min={0}
              max={100000}
              step={0.01}
              defaultValue={toDollars(show?.prices.double)}
              required
            />
          </div>
        </fieldset>
        <TextField
          label="Note for vendors (optional)"
          name="note"
          placeholder="Returning vendors first until 15 Nov, then open to all"
          defaultValue={show?.note}
          maxLength={200}
        />
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            name="applicationsOpen"
            defaultChecked={show?.applicationsOpen ?? false}
            className="mt-0.5 size-5.5 shrink-0 accent-white"
          />
          <span>Applications are open, so vendors can apply now.</span>
        </label>
        {!show && (
          <p className="text-body-s text-fg-secondary">
            New shows get the standard floor plan: rows A to E, 58 tables.
          </p>
        )}
        <p role="alert" className="text-body-s text-highlight empty:hidden">
          {error}
        </p>
        <div className="flex flex-wrap gap-3">
          <Button type="submit" disabled={pending}>
            {show ? "Save changes" : "Create show"}
          </Button>
          <ButtonLink href="/admin/shows" variant="secondary">
            Cancel
          </ButtonLink>
        </div>
      </form>
    </Card>
  );
}
