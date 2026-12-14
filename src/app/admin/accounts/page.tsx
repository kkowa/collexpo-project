import type { Metadata } from "next";
import { AccountCard } from "@/components/admin/account-card";
import { AdminHeader } from "@/components/admin/admin-header";
import { Button, ButtonLink } from "@/components/ui/button";
import { getAccounts } from "@/lib/admin-data";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Accounts",
  robots: { index: false },
};

export default async function AccountsPage({
  searchParams,
}: PageProps<"/admin/accounts">) {
  await requireAdmin();
  const query = await searchParams;

  // Anything unexpected in the URL falls back to the default view.
  const search =
    typeof query.q === "string" ? query.q.trim().slice(0, 100) : "";
  const page = /^[1-9]\d{0,4}$/.test(String(query.page))
    ? Number(query.page)
    : 1;

  const { items, totalCount, hasNextPage } = await getAccounts({
    search,
    page,
  });

  const link = (next: { page: number }) => ({
    pathname: "/admin/accounts",
    query: Object.fromEntries(
      Object.entries({ q: search, ...next }).filter(([, value]) => value),
    ),
  });

  return (
    <>
      <AdminHeader />
      <main className="mx-auto w-full max-w-[1000px] flex-1 px-6 pt-10 pb-20 lg:pt-15">
        <h1 className="type-heading text-h1 lg:text-display-l">Accounts</h1>
        <p className="mt-2 text-body-s text-fg-secondary">
          {search
            ? `${totalCount} ${totalCount === 1 ? "account matches" : "accounts match"} “${search}”.`
            : `${totalCount} ${totalCount === 1 ? "person has" : "people have"} an account, newest first.`}
        </p>
        <form
          action="/admin/accounts"
          role="search"
          className="mt-6 flex flex-wrap items-center gap-3"
        >
          <label className="min-w-0 flex-1 basis-64">
            <span className="sr-only">Search accounts</span>
            <input
              type="search"
              name="q"
              defaultValue={search}
              maxLength={100}
              placeholder="Name, email or phone"
              className="h-11 w-full rounded-md border border-line-input bg-page px-4 text-body-m text-fg placeholder:text-fg-tertiary hover:border-fg-secondary"
            />
          </label>
          <Button type="submit" variant="secondary" size="sm">
            Search
          </Button>
          {search && (
            <ButtonLink href="/admin/accounts" variant="secondary" size="sm">
              Clear
            </ButtonLink>
          )}
        </form>
        {items.length === 0 ? (
          <p className="mt-8 text-body-l">Nobody here.</p>
        ) : (
          <ul className="mt-8 space-y-4">
            {items.map((account) => (
              <li key={account.id}>
                <AccountCard {...account} />
              </li>
            ))}
          </ul>
        )}
        {(page > 1 || hasNextPage) && (
          <div className="mt-6 flex gap-3">
            {page > 1 && (
              <ButtonLink
                href={link({ page: page - 1 })}
                variant="secondary"
                size="sm"
              >
                ← Previous
              </ButtonLink>
            )}
            {hasNextPage && (
              <ButtonLink
                href={link({ page: page + 1 })}
                variant="secondary"
                size="sm"
              >
                Next →
              </ButtonLink>
            )}
          </div>
        )}
      </main>
    </>
  );
}
