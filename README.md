# Collexpo

Vendor table booking for Collexpo shows. Built with Next.js, Clerk and PostgreSQL.

## Getting Started

You need [Node.js](https://nodejs.org) 20.12 or newer and
[Docker Desktop](https://www.docker.com/products/docker-desktop/), which must be
running.

1. Install the packages:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and add both Clerk keys. Use the keys
   the project owner gives you, or ones from your own free Clerk application
   with email, password, Google, and first and last name turned on.

3. Start the database, create its tables and add the 2027 shows:

   ```bash
   npm run db:setup
   ```

4. Start the app, then open [http://localhost:3000](http://localhost:3000):

   ```bash
   npm run dev
   ```

### Try it out

1. Sign up at `/sign-up`, then apply for Sydney. You fill in a vendor profile
   first.
2. Make an account an admin (see below), sign in at `/sign-in` and approve
   the application.
3. Sign in as the vendor again, pick a table and continue to payment. Payments
   aren't connected, so it stops there.

With Clerk's development keys, an address like `vendor+clerk_test@example.com`
gets no email. Its code is always `424242`.

Before opening a pull request, run `npm run typecheck`, `npm run lint` and
`npm run build`.

## Authentication (Clerk)

- Everyone signs in at `/sign-in`. Vendors sign up at `/sign-up`, and anyone
  can reset their password at `/forgot-password`.
- After signing in, `/after-sign-in` sends people back to the page they were
  heading to. Otherwise, admins go to `/admin` and vendors go to `/shows`.
- To make someone an admin, open their user in the
  Clerk Dashboard and set their **public** metadata to `{ "role": "admin" }`.
- So the site header can tell admins apart without calling Clerk on every page,
  add the role to the session token: in the Clerk Dashboard, open
  **Sessions → Customize session token** and set it to
  `{ "metadata": "{{user.public_metadata}}" }`. Without this it still works,
  but each signed-in page makes an extra call to Clerk.

Every vendor page calls `requireSignIn()` or `requireVendor()`, and every admin
page calls `requireAdmin()`, all from `src/lib/auth.ts`.

## Database (PostgreSQL)

It runs in Docker, set up by `compose.yaml`. Everyone has their own copy.

| Command | What it does |
|---|---|
| `npm run db:setup` | Starts the database, creates or updates its tables and adds any missing shows. Safe to run again |
| `npm run db:up` | Only starts it |
| `npm run db:studio` | Opens a browser view of the data |
| `docker compose stop` | Stops it and keeps the data |
| `docker compose down --volumes` | **Deletes all the data**, to start again |

| File | What it's for |
|---|---|
| `src/db/schema.ts` | The tables. After a change, run `npm run db:generate`, then `npm run db:migrate` |
| `drizzle/` | Generated SQL migrations. Commit these |
| `src/lib/data.ts` | Everything pages read |
| `src/lib/actions.ts` | Everything vendors can save |
| `src/lib/admin-data.ts`, `src/lib/admin-actions.ts` | The same for admins |

Admins review applications at `/admin`.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
