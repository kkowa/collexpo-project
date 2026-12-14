import { SignOutButton } from "@/components/auth/sign-out-button";
import { LoadingBar } from "@/components/layout/loading-bar";
import { Logo } from "@/components/layout/logo";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { NotificationsMenu } from "@/components/layout/notifications-menu";
import { markAdminNotificationsRead } from "@/lib/admin-actions";
import { getAdminNotifications } from "@/lib/admin-data";
import { AdminNavLinks } from "./admin-nav-links";

/**
 * `bare` leaves out the links and notifications, for people who aren't
 * admins, such as on the no-access page.
 */
export async function AdminHeader({ bare = false }: { bare?: boolean }) {
  const signOut = <SignOutButton redirectUrl="/sign-in" />;

  return (
    <header className="relative z-20 bg-page">
      <div className="mx-auto flex min-h-20 max-w-[1248px] items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-4">
          <Logo />
          <span className="type-label text-label-m text-fg-secondary">
            Admin
          </span>
        </div>
        {bare ? (
          signOut
        ) : (
          <div className="flex items-center gap-2 lg:gap-7">
            <nav aria-label="Admin" className="hidden gap-8 lg:flex">
              <AdminNavLinks />
            </nav>
            <NotificationsMenu
              notifications={await getAdminNotifications()}
              markRead={markAdminNotificationsRead}
              emptyText="Nothing yet. New applications and accounts show up here."
            />
            <div className="hidden lg:block">{signOut}</div>
            <MobileMenu>
              <AdminNavLinks />
              {signOut}
            </MobileMenu>
          </div>
        )}
      </div>
      <LoadingBar />
    </header>
  );
}
