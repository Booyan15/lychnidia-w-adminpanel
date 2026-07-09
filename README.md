# Lychnidia Menu

Modern Next.js digital menu for Restaurant Lychnidia with a mobile-first public menu and a protected admin panel.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Prisma
- PostgreSQL for production persistence

## Run Locally

Copy the example environment file and fill in real local values:

```bash
cp .env.example .env.local
```

Required local variables:

```bash
DATABASE_URL="postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require"
ADMIN_PASSWORD="change-this-password"
ADMIN_SESSION_SECRET="change-this-long-random-secret"
```

Install dependencies, create the Prisma tables, seed the menu, and start Next.js:

```bash
npm install
npm run db:setup
npm run dev
```

Open:

- Public Macedonian menu: `http://localhost:3000`
- Public English menu: `http://localhost:3000/en`
- Admin panel: `http://localhost:3000/admin`

## Environment Variables

Create `.env.local` for local development. `.env` is not required for this project. Do not commit either file.

```bash
DATABASE_URL="postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require"
ADMIN_PASSWORD="change-this-password"
ADMIN_SESSION_SECRET="change-this-long-random-secret"
```

`ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET` are both required for `/admin`. Do not prefix either admin variable with `NEXT_PUBLIC_`.

## Data Storage

The production data model is in `prisma/schema.prisma`:

- `Category`: `id`, `name`, `slug`, `image`, `sortOrder`, `createdAt`, `updatedAt`
- `Product`: `id`, `name`, `description`, `price`, `categoryId`, `image`, `available`, `sortOrder`, `createdAt`, `updatedAt`

Names and descriptions are bilingual JSON objects:

```json
{ "mk": "Пиво", "en": "Beer" }
```

The seed source is `data/menu.json`. It contains all existing menu data: 20 categories and 211 products.

When `DATABASE_URL` is configured, the app reads/writes through Prisma. If `DATABASE_URL` is missing or the tables have not been created, the app shows a setup message instead of a raw Prisma error.

## Database Setup

After setting `DATABASE_URL`:

```bash
npm run prisma:generate
npm run db:push
npm run db:seed
```

Or run the combined setup:

```bash
npm run db:setup
```

The seed uses upsert operations, so it can be run multiple times without deleting existing rows.

## Vercel Setup

Add these Environment Variables in Vercel for Production, Preview, and Development as needed:

- `DATABASE_URL`
- `ADMIN_PASSWORD`
- `ADMIN_SESSION_SECRET`

Redeploy after adding or changing environment variables.

This project currently uses `prisma db push` rather than migration files. For production, run schema changes intentionally from a trusted local machine with `.env.local` pointing at the target production database:

```bash
npm run prisma:generate
npm run db:push
npm run db:seed
```

Before running `db:push` against production, confirm that `DATABASE_URL` points to the correct database and that you have a backup or provider restore point. For larger future schema changes, prefer Prisma migrations and run `prisma migrate deploy` during the production release process.

## Admin Panel

Open `/admin` and log in with `ADMIN_PASSWORD`.

The owner can:

- add, edit, delete products
- edit product name, price, description, category, image path/URL, and availability
- reorder products
- add, edit, delete, and reorder categories
- search products by name/description
- filter products by category

This is basic password protection, not full production-grade user management. For multi-user admin access, add a proper auth provider.

## Images

Existing assets are preserved in `images/` and copied for Next.js under `public/images/`. Existing paths like `/images/beer.jpeg` work in the app.

Image upload is not implemented. The admin uses an image path/URL input. For production uploads, add object storage such as S3, Supabase Storage, or Vercel Blob.

## Build

```bash
npm run lint
npm run build
npm run start
```

The build script runs `next build` and then mirrors generated server chunks for `next start` compatibility in this local workspace.
