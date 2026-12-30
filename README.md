# CMS Starter (Next.js 16 + Drizzle + MySQL + Puck Editor)

A clean, WordPress-style starter project built with **Next.js 16** (App Router, Turbopack, Cache Components), **Drizzle ORM** + **MySQL**, **Tailwind CSS v4**, and **Puck** (`@puckeditor/core`) visual page builder.

Starts with a blank `/` Home page and an empty navbar so you can build new websites quickly without ripping out hardcoded pages.

## Features

- **Custom CMS Dashboard** (`/admin`)
  - **Dashboard** (`/admin/dashboard`) — visitor analytics & quick actions
  - **Pages** (`/admin/pages`)
    - **Halaman Website** — create/delete dynamic pages, edit in Puck, instant **Default ↔ Custom** toggle
    - **Menu Navbar** — drag-and-drop navigation builder (`@dnd-kit`) with dropdown groups & visibility toggles, synced with internal pages
  - **User Management** (`/admin/user-management`) — create/edit/deactivate accounts, forced password change on default password, password reset
  - **Auth & Security** — Argon2id hashing, DB-backed sessions, rate limiting, `requireUser()` checks at DAL + Server Actions + `proxy.ts`
- **Full-Screen Puck Visual Editor** (`/page/edit/[id]`)
  - Draft saving (`Simpan Draft`) & publishing (`Publish`) with tag-based cache invalidation (`updateTag`)
  - Responsive viewport previews (`360px`, `768px`, `1280px`)
  - Image uploads saved to `storage/uploads` and served via `/uploads/[name]`
  - Custom Outline block naming (`Nama Blok (Outline)`)
  - Pre-built blocks in `lib/puck/config.tsx`:
    - **Layout**: `Hero`, `Section`, `Columns`, `Card`, `Overlay`, `Footer`, `Spacer`
    - **Konten**: `Heading`, `Text`, `Image`, `Icon` (Lucide), `Carousel`, `WallOfTrust`, `ExpandingCards`, `Button`
- **Dynamic Public Routing**
  - `/` renders a blank default page until you publish a Puck layout and switch it to **Custom**
  - `/[...slug]` serves any custom page created in the CMS (`404` for unregistered paths)

## Prerequisites

- **Node.js** `>= 20`
- **MySQL** (or MariaDB) running locally or remotely

## First-Time Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Create `.env` from `.env.example`**

   ```bash
   cp .env.example .env
   ```

   Update `DATABASE_URL` with your MySQL credentials:

   ```env
   DATABASE_URL="mysql://user:password@127.0.0.1:3306/cms_starter"
   ```

   Make sure the target database already exists in MySQL:

   ```sql
   CREATE DATABASE cms_starter;
   ```

3. **Run database migrations**

   ```bash
   npm run db:migrate
   ```

4. **Seed initial admin user & Home page**

   ```bash
   npm run db:seed:user
   npm run db:seed:pages
   ```

   > **Note:** Check `scripts/userSeed.ts` for the initial admin NIK/password. Change the default credentials before pushing to a public repository or deploying to production.

5. **Start the development server**

   ```bash
   npm run dev
   ```

   - Public site: `http://localhost:3000`
   - CMS Login: `http://localhost:3000/admin/login`

## Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Next.js dev server (Turbopack) |
| `npm run build` | Build production bundle (verifies TypeScript & Cache Components) |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run db:generate` | Generate a new Drizzle migration from `db/schema.ts` |
| `npm run db:migrate` | Apply pending Drizzle migrations |
| `npm run db:seed:user` | Seed the initial admin account |
| `npm run db:seed:pages` | Seed the blank `/` Home page (idempotent) |

## Using the CMS & Puck Editor

1. Open `/admin/login` and sign in with your seeded admin account.
2. You will be prompted to change the default password on first login.
3. Go to **Pages → Halaman Website**:
   - Click **Edit** on **Home** (or click **+ Tambah Halaman** to create a new page and optionally add it to the navbar).
   - Build the layout using the Puck blocks, upload images, and click **Publish**.
   - Switch the page toggle from **Default** to **Custom** to make it live on the public site.
4. Go to **Pages → Menu Navbar** to manage links, dropdown groups, visibility, and drag-and-drop order.

## Customization Guide

- **Add/edit Puck blocks**: `lib/puck/config.tsx`
- **Custom interactive Puck blocks**: `lib/puck/` (mark with `'use client'` if using hooks; never import `db` or `server-only`)
- **Navbar / Footer defaults**: `components/Navbar.tsx`, `components/Footer.tsx`, `lib/navigation/defaults.ts`
- **Plain fallback page**: `components/DefaultPlainPage.tsx`
- **Database schema**: `db/schema.ts` (run `npm run db:generate && npm run db:migrate` after edits)
- **CSP & LAN dev access**: `next.config.ts` (`allowedDevOrigins` for testing on phones over HTTP; HTTPS headers apply in production only)

## Checklist When Starting a New Project

- [ ] Update `name` in `package.json` and metadata/title in `app/layout.tsx`
- [ ] Replace branding/logo in `public/media/` and `components/Navbar.tsx` / `app/admin/(protected)/_shell.tsx`
- [ ] Update default address/phone/map URL in `lib/puck/config.tsx` (`Footer` block)
- [ ] Change initial admin credentials in `scripts/userSeed.ts` (and `lib/auth/constants.ts` if desired)
- [ ] Ensure `.env` and `storage/uploads/*` are **not** committed (already covered by `.gitignore`)
- [ ] Run `npm run build` to verify before deploying
