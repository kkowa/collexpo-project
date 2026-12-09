"use client";

import { useState, useTransition } from "react";
import type { VendorProfile } from "@/types";
import { saveProfile } from "@/lib/actions";
import { CATEGORIES, STATES } from "@/lib/options";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChipGroup } from "@/components/ui/chip-group";
import { TextField } from "@/components/ui/text-field";
import { useShowLoading } from "@/lib/loading";

const toOptions = <T extends string>(values: readonly T[]) =>
  values.map((value) => ({ value, label: value }));

export function ProfileForm({
  vendor,
  returnPath,
}: {
  vendor: VendorProfile | null;
  returnPath: string;
}) {
  const [state, setState] = useState(vendor ? [vendor.state] : []);
  const [categories, setCategories] = useState(vendor?.categories ?? []);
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
            // Redirects to returnPath unless something needs fixing.
            const result = await saveProfile(returnPath, form);
            if (result) setError(result.error);
          });
        }}
        className="space-y-6"
      >
        <TextField
          label="Business name"
          name="businessName"
          autoComplete="organization"
          defaultValue={vendor?.businessName}
          maxLength={100}
          required
        />
        <TextField
          label="Phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          placeholder="0412 345 678"
          defaultValue={vendor?.phone}
          maxLength={20}
          required
        />
        <ChipGroup
          legend="State"
          name="state"
          options={toOptions<string>(STATES)}
          selected={state}
          onChange={setState}
        />
        <ChipGroup
          legend="What do you sell?"
          name="categories"
          options={toOptions<string>(CATEGORIES)}
          selected={categories}
          onChange={setCategories}
          multiple
        />
        <p role="alert" className="text-body-s text-highlight empty:hidden">
          {error}
        </p>
        <Button type="submit" disabled={pending}>
          Save profile →
        </Button>
      </form>
    </Card>
  );
}
