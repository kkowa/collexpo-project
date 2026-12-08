"use client";

import { useState } from "react";
import { formatPrice } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TextField } from "@/components/ui/text-field";

/**
 * Layout only. The fields have no `name` and submitting sends nothing. Use the
 * payment provider's hosted fields here so card numbers never reach this app.
 */
export function PaymentForm({ total }: { total: number }) {
  const [submitted, setSubmitted] = useState(false);

  return (
    <Card className="p-6 lg:p-8">
      <form
        autoComplete="off"
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(true);
        }}
        className="space-y-4"
      >
        <TextField label="Name on card" placeholder="E.g. John Smith" />
        <TextField
          label="Card number"
          inputMode="numeric"
          placeholder="1234 5678 9012 3456"
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Expiry"
            inputMode="numeric"
            placeholder="MM / YY"
          />
          <TextField label="CVC" inputMode="numeric" placeholder="123" />
        </div>
        <p className="text-body-s text-fg-secondary">
          Secure card payment. Cancellations more than 30 days before the show
          are refunded minus a $25 admin fee.
        </p>
        <Button type="submit" fullWidth>
          Pay {formatPrice(total)}
        </Button>
        <p role="status" className="text-body-s text-highlight">
          {submitted &&
            "Payments aren't connected yet. Nothing was sent or charged."}
        </p>
      </form>
    </Card>
  );
}
