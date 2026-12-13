import { Logo } from "./logo";

export function SiteFooter() {
  return (
    <footer className="bg-surface">
      <div className="mx-auto max-w-[1248px] px-4 pt-16 pb-8 sm:px-6 lg:pt-22">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <Logo size="lg" />
          <address className="not-italic">
            <p className="type-label mb-2 text-label-m">Vendor enquiries</p>
            <a
              href="mailto:vendors@collexpogroup.com"
              className="block py-0.5 text-info hover:underline md:text-fg"
            >
              vendors@collexpogroup.com
            </a>
            <a
              href="https://collexpogroup.com"
              className="block py-0.5 text-info hover:underline md:text-fg"
            >
              collexpogroup.com
            </a>
          </address>
        </div>
        <div aria-hidden className="keyline mt-8 hidden h-[3px] md:block" />
        <div className="mt-8 flex flex-col justify-between gap-3 md:flex-row md:items-center">
          <p className="text-body-s text-fg-secondary">
            © 2026 The Collexpo Group
          </p>
          <p className="type-label text-label-m">
            Collect • Connect • Celebrate
          </p>
        </div>
      </div>
    </footer>
  );
}
