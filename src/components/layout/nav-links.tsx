import Link from "next/link";

const linkClass =
  "type-label py-2 text-label-m transition-colors hover:text-highlight";

export function NavLinks({
  signedIn,
  admin,
}: {
  signedIn: boolean;
  admin: boolean;
}) {
  return (
    <>
      <Link href="/shows" className={linkClass}>
        Shows
      </Link>
      <a
        href="https://www.eventbrite.com.au/o/121508194850"
        target="_blank"
        rel="noreferrer"
        className={linkClass}
      >
        Tickets <span aria-hidden>↗</span>
        <span className="sr-only">(opens in a new tab)</span>
      </a>
      <Link href={signedIn ? "/bookings" : "/sign-in"} className={linkClass}>
        {signedIn ? "My bookings" : "Account"}
      </Link>
      {admin && (
        <Link href="/admin" className={linkClass}>
          Admin
        </Link>
      )}
    </>
  );
}
