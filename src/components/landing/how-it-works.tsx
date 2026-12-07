import { Card } from "@/components/ui/card";

const STEPS = [
  {
    title: "Make your profile",
    body: "Business, contact details and what you sell. You only do this once.",
  },
  {
    title: "Apply for a show",
    body: "One click pulls in your profile. Add tables and what you're bringing. Returning vendors get first access.",
  },
  {
    title: "Get the call",
    body: "We review every application ourselves. You're notified by email and in your account either way.",
  },
  {
    title: "Pick your table. Pay.",
    body: "Choose your spot on the floor plan and pay online to lock it in.",
  },
];

export function HowItWorks() {
  return (
    <section className="mx-auto w-full max-w-[1200px] px-5 pt-16 sm:px-6 lg:pt-25">
      <h2 className="type-heading mb-7 text-h1 lg:text-display-l">
        How vending works
      </h2>
      <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map(({ title, body }, index) => (
          <li key={title}>
            <Card fill className="p-6 pb-8">
              <p
                aria-hidden
                className={`type-heading text-display-l ${index % 2 ? "text-pink" : "text-info"}`}
              >
                0{index + 1}
              </p>
              <h3 className="type-heading mt-2 text-h2">{title}</h3>
              <p className="mt-2 text-fg-secondary">{body}</p>
            </Card>
          </li>
        ))}
      </ol>
    </section>
  );
}
