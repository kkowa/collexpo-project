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

## Deploy to a VPS with Docker

`Dockerfile` builds the website into an image called `my-website`.
`compose.production.yaml` runs it on the VPS next to its own PostgreSQL
database. On Windows, use Git Bash for the commands on your computer, because
PowerShell can corrupt the files.

### First time

1. On the VPS, install Docker and make a folder for the site:

   ```bash
   apt update && apt upgrade -y
   curl -fsSL https://get.docker.com | sh

   docker --version
   docker compose version

   mkdir -p /root/collexpo
   ```

2. On your computer, build the image and export a copy of your local database,
   which must be running:

   ```bash
   docker build --build-arg NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=YOUR_KEY -t my-website:latest .
   docker save my-website:latest | gzip > my-website.tar.gz
   docker compose exec -T db pg_dump -U collexpo -d collexpo --format=custom > collexpo.dump
   ```

3. Copy everything to the VPS:

   ```bash
   scp my-website.tar.gz collexpo.dump root@YOUR_VPS_IP:/root/collexpo/
   scp compose.production.yaml root@YOUR_VPS_IP:/root/collexpo/compose.yaml
   ```

4. On the VPS, create the `.env` file with a random database password, then
   open it and fill in `CLERK_SECRET_KEY`. Do this only once: the database keeps
   the password it was created with.

   ```bash
   cd /root/collexpo
   (umask 077 && printf 'POSTGRES_PASSWORD=%s\nCLERK_SECRET_KEY=\n' "$(openssl rand -hex 24)" > .env)
   nano .env
   ```

5. Load the image, start the empty database, copy the data in, then start the
   website:

   ```bash
   docker load < my-website.tar.gz
   docker compose up --detach --wait db
   docker compose exec -T db pg_restore -U collexpo -d collexpo --single-transaction < collexpo.dump
   docker compose up --detach
   ```

   If `pg_restore` fails, nothing is saved, so it's safe to fix and run again.
   It fails on purpose if the tables already exist.

6. Check it with `curl -I http://127.0.0.1:3000`. It's only reachable from the
   VPS itself until a web server with HTTPS, such as Caddy or nginx, forwards
   visitors to port 3000.

Vendors are matched to their Clerk user ID, and Clerk's production keys have
different users from its development keys. If you switch to production keys,
vendors and applications from development won't belong to anyone. To start
without them, skip `collexpo.dump` and `pg_restore`. Once the database is
running, create the tables and add the shows as below, then run
`npm run db:seed` the same way.

### Updating it

For a new version of the website, build, save and copy the image again, then run
`docker load < my-website.tar.gz && docker compose up --detach` on the VPS.

If `drizzle/` has new migrations, apply them before starting the new version.
Open a tunnel to the VPS database and leave it running:

```bash
ssh -N -L 5434:127.0.0.1:5432 root@YOUR_VPS_IP
```

Then, in a second Git Bash window, using the password from the VPS `.env` file:

```bash
DATABASE_URL=postgresql://collexpo:YOUR_DB_PASSWORD@127.0.0.1:5434/collexpo npm run db:migrate
```

### Backups

Nothing backs up the database automatically. To save a copy, run this on the VPS
and keep the file somewhere else:

```bash
cd /root/collexpo
docker compose exec -T db pg_dump -U collexpo -d collexpo --format=custom > backup-$(date +%F).dump
```

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
