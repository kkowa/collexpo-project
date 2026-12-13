import type { VendorProfile } from "@/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function VendorProfileCard({ vendor }: { vendor: VendorProfile }) {
  return (
    <Card accent="keyline">
      <p className="type-label text-label-m text-fg-secondary">
        Vendor profile
      </p>
      <h2 className="type-heading mt-3 text-h2">{vendor.businessName}</h2>
      <p className="mt-3 text-body-s">
        {vendor.contactName} · {vendor.phone}
        <br />
        {vendor.email} · {vendor.state}
      </p>
      <ul className="mt-3 mb-5 flex flex-wrap gap-2">
        {vendor.categories.map((category) => (
          <li
            key={category}
            className="rounded-sm border border-line-input px-2 py-1 text-body-s"
          >
            {category}
          </li>
        ))}
      </ul>
      {/* The design has no edit screen yet. */}
      <Button variant="secondary" size="sm" disabled>
        Edit profile
      </Button>
    </Card>
  );
}
