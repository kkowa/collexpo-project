import type { VendorProfile } from "@/types";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const EDIT_HREF = "/profile?redirect_url=/bookings";

export function VendorProfileCard({
  vendor,
}: {
  vendor: VendorProfile | null;
}) {
  if (!vendor) {
    return (
      <Card accent="keyline">
        <h2 className="type-heading text-h2">Vendor profile</h2>
        <p className="mt-3 mb-5 text-body-s">
          Add your business details once and reuse them for every show.
        </p>
        <ButtonLink href={EDIT_HREF} size="sm">
          Set up profile
        </ButtonLink>
      </Card>
    );
  }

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
      <ButtonLink href={EDIT_HREF} variant="secondary" size="sm">
        Edit profile
      </ButtonLink>
    </Card>
  );
}
