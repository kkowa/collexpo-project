// The design shows only the first answer. The others reuse wording from
// elsewhere in the design and need a check by the client.
const FAQS = [
  {
    question: "Do I apply for every show?",
    answer:
      "Yes. Each show is reviewed by hand so there is a good mix of sellers. Your profile is reused, so it takes a couple of minutes.",
  },
  {
    question: "Do returning vendors get priority?",
    answer:
      "Yes. Returning vendors get first access, then remaining tables open to everyone.",
  },
  {
    question: "When do I pay?",
    answer: "Only once you're approved and have picked your tables.",
  },
  {
    question: "What if a show is full?",
    answer:
      "You go on the waitlist and we'll tell you the moment a table opens up.",
  },
];

export function VendorFaq() {
  return (
    <section className="mx-auto w-full max-w-[868px] px-6 py-16 lg:py-25">
      <h2 className="type-heading mb-6 text-h1 lg:text-display-l">
        Vendor FAQ
      </h2>
      {FAQS.map(({ question, answer }, index) => (
        <details
          key={question}
          open={index === 0}
          className="group border-t border-line"
        >
          <summary className="type-heading flex list-none items-center justify-between gap-4 py-4.5 text-h3 transition-colors hover:text-highlight [&::-webkit-details-marker]:hidden">
            {question}
            <span aria-hidden className="text-pink">
              <span className="group-open:hidden">+</span>
              <span className="hidden group-open:inline">–</span>
            </span>
          </summary>
          <p className="max-w-[680px] pb-6">{answer}</p>
        </details>
      ))}
    </section>
  );
}
