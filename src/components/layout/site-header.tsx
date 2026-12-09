import { getNotifications } from "@/lib/data";
import { isAdmin, isSignedIn } from "@/lib/auth";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { ButtonLink } from "@/components/ui/button";
import { LoadingBar } from "./loading-bar";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";
import { NavLinks } from "./nav-links";
import { NotificationsMenu } from "./notifications-menu";

export async function SiteHeader() {
  const signedIn = await isSignedIn();
  const [notifications, admin] = signedIn
    ? await Promise.all([getNotifications(), isAdmin()])
    : [[], false];

  const accountAction = signedIn ? (
    <SignOutButton />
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
            <NavLinks signedIn={signedIn} admin={admin} />
          </nav>
          {signedIn && <NotificationsMenu notifications={notifications} />}
          <div className="hidden lg:block">{accountAction}</div>
          <MobileMenu>
            <NavLinks signedIn={signedIn} admin={admin} />
            {accountAction}
          </MobileMenu>
        </div>
      </div>
      <LoadingBar />
    </header>
  );
}
