import { getNotifications } from "@/lib/data";
import { getSession } from "@/lib/session";
import { endDemoSession } from "@/lib/session-actions";
import { Button, ButtonLink } from "@/components/ui/button";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";
import { NavLinks } from "./nav-links";
import { NotificationsMenu } from "./notifications-menu";

export async function SiteHeader() {
  const signedIn = (await getSession()) !== null;
  const notifications = signedIn ? await getNotifications() : [];

  const accountAction = signedIn ? (
    <form action={endDemoSession}>
      <Button type="submit" variant="secondary" size="sm">
        Sign out
      </Button>
    </form>
  ) : (
    <ButtonLink href="/shows" size="sm">
      Apply for a table
    </ButtonLink>
  );

  return (
    <header className="relative z-20 bg-page">
      <div className="mx-auto flex min-h-20 max-w-[1248px] items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />
        <div className="flex items-center gap-2 lg:gap-7">
          <nav aria-label="Main" className="hidden gap-8 lg:flex">
            <NavLinks signedIn={signedIn} />
          </nav>
          {signedIn && <NotificationsMenu initial={notifications} />}
          <div className="hidden lg:block">{accountAction}</div>
          <MobileMenu>
            <NavLinks signedIn={signedIn} />
            {accountAction}
          </MobileMenu>
        </div>
      </div>
      <div aria-hidden className="keyline h-[3px]" />
    </header>
  );
}
