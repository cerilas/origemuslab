# Origemus – Strategic Intelligence for Complex Decision Systems

Modern Next.js 16 (App Router) + TypeScript + PostgreSQL web application replicating all bilingual (EN/TR) content of `origemus.com` with a minimalistic scientific UI, full Admin Console (`/admin`), and Railway deployment configuration.

## Features

- **Minimalistic Scientific UI**: Dark Space Blue & Paper Light scientific themes (`Inter`, `Montserrat`, `JetBrains Mono`), subtle coordinate grid, accessible navigation, and instant EN/TR language toggle.
- **Complete Content Parity**: Home, About Origemus, Research Programs, Projects & Demos, Model Library, Publications, People, Training & Consulting, Highlights, and Contact (with database-backed inquiry form).
- **PostgreSQL-Backed Admin Console (`/admin`)**:
  - Edit Global settings, Contact info, Home page, About page, and all subpage headings/intros/notes.
  - Full CRUD for Research Programs, Projects, Model Library, Publications, People, Training & Consulting, and Highlights.
  - Media Library storing uploaded images and PDFs directly in PostgreSQL (`BYTEA`) so uploads persist across Railway redeploys.
  - Contact Inquiry inbox and password management.

## Railway Deployment

1. Push this repository to GitHub (or deploy via Railway CLI: `railway up`).
2. Create a new project on [Railway](https://railway.com) and add a **PostgreSQL** database service.
3. In your Next.js service **Variables**, add:
   - `DATABASE_URL` = `${{Postgres.DATABASE_URL}}` (reference the Railway Postgres service)
   - `ADMIN_USERNAME` = `admin`
   - `ADMIN_PASSWORD` = `<your-strong-password>`
   - `SESSION_SECRET` = `<random-64-char-hex-string>`
   - `UPLOAD_DIR` = `/uploads`
4. Attach a **Railway Volume** to your Next.js service with **Mount Path**: `/uploads` so uploaded cover photos, team portraits, and PDFs persist permanently across redeploys.
5. Deploy. On first boot, the app automatically creates all PostgreSQL tables and seeds all Origemus content (`src/db/init.ts`).
6. Healthcheck is configured at `/api/health` in `railway.json`.
