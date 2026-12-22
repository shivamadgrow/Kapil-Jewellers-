# Suvarna Shilpi Jewellers — A Govt Approved Valuer

Production-ready retail, B2B wholesale, and old gold/silver buyback jewellery platform built for **Suvarna Shilpi Jewellers** (Chimanlal Girdharlal Rd, Near Amar Complex, Swastik Society, Navrangpura, Ahmedabad, Gujarat 380009).

## Tech Stack
- **Framework**: Next.js 16 (App Router, TypeScript, Tailwind CSS v4)
- **Database**: PostgreSQL with Prisma ORM (`DATABASE_URL` & `DATABASE_URL_POOLED`)
- **Images**: Pre-generated WebP studio catalog in `/public/products`, with sharp WebP conversion + optional watermark + Vercel Blob / local `/public/uploads`
- **Auth**: Role-based HTTP-only JWT sessions (`ADMIN`, `STAFF`, `WHOLESALE_DEALER`) via `jose` + `bcryptjs`
- **Automation**: Live bullion rate API sync + Vercel Schedules (`/api/cron/rates`), CSV/Excel `.xlsx` bulk product import, SKU-mapped bulk image upload, auto-generated PDF catalogues (`/api/catalogue/pdf`), dynamic `sitemap.xml`, `robots.txt`, and JSON-LD Schema.org markup

---

## Quick Start (Local Development)

1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Configure environment**:
   ```bash
   cp .env.example .env.local
   ```
   Fill in `DATABASE_URL` (PostgreSQL) and `AUTH_SECRET` (`openssl rand -base64 32`).
3. **Generate studio images (already committed in `public/products`)**:
   ```bash
   npm run generate:images
   ```
4. **Push database schema & seed 110+ products**:
   ```bash
   npx dotenv -e .env.local -- npx prisma db push
   npx dotenv -e .env.local -- npm run db:seed
   ```
5. **Run dev server**:
   ```bash
   npm run dev
   ```

---

## Default Seeded Accounts (Change Passwords After First Login!)

| Role | Email | Default Password | Portal |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@suvarnashilpi.in` | `SuvarnaAdmin@2026` | `/admin` |
| **Staff** | `staff@suvarnashilpi.in` | `SuvarnaStaff@2026` | `/admin` |
| **Wholesale Dealer** | `dealer@suvarnashilpi.in` | `DealerB2B@2026` | `/wholesale` |

---

## Client Guide: Daily Operations

### 1. Adding Products (Single or Bulk)
- **Single Product**: Sign in at `/admin` → **Products** tab → enter SKU, select category, metal, purity, weight (g), making charge %, upload images (automatically converted to WebP with optional logo watermark), and submit. Slug, SEO title, meta description, and alt text are generated automatically.
- **Bulk Spreadsheet Import**: Go to **Bulk CSV / Images** → click **Download Sample CSV Template**, fill in rows in Excel/Google Sheets, and upload `.csv` or `.xlsx`.
- **Bulk Image Auto-Mapping**: Name product photos starting with the product SKU (e.g., `KJ-GLD-001.jpg`) and upload all at once in the **Bulk Image Upload** box.

### 2. Updating Live Gold, Silver & Buyback Rates
- Go to `/admin` → **Live Rates & Margins**.
- Click **Sync Bullion API** to pull spot rates (uses `GOLD_API_KEY` if set or public spot feeds), or edit Retail ₹/g, Wholesale ₹/g, Buyback Deduction %, and GST % manually and click **Save All Rates**.
- Every product price and the Old Gold/Silver Buyback Calculator updates across the entire website immediately.

### 3. Handling Leads & Enquiries
- Go to `/admin` → **Leads CRM** to view Retail, Wholesale, Buyback, Valuation, Custom Order, and Contact enquiries.
- Update lead status (`NEW` → `CONTACTED` → `QUOTED` → `CONVERTED` → `CLOSED`), press `Enter` on the notes field to save internal remarks, click **Reply** for one-click WhatsApp chat, or click **Export Leads CSV**.

### 4. Updating Govt Valuer Licence No., Timings & Offers
- Sign in as `ADMIN` → **Settings & Trust Badges** tab to set the official Govt Approved Valuer Licence Number, Trusted Since year, daily hours, announcement bar, first-visit popup offer, and dealer visibility toggle.

---

## Deployment (Vercel & VPS)

### Vercel Deployment
1. Push repository to GitHub and connect on Vercel.
2. Provision **Prisma Postgres** or **Neon Postgres** from the Vercel Marketplace (sets `DATABASE_URL` / `DATABASE_URL_POOLED`) and optionally **Vercel Blob** (`BLOB_READ_WRITE_TOKEN`).
3. Add `AUTH_SECRET` and `NEXT_PUBLIC_SITE_URL` in Vercel Environment Variables.
4. Run `npx prisma db push` and `npm run db:seed` against your production database.

### VPS Deployment (Ubuntu + PM2 + Nginx)
1. Provision PostgreSQL 15+ and Node.js 22+ LTS.
2. Set `.env` with `DATABASE_URL`, `AUTH_SECRET`, and `NEXT_PUBLIC_SITE_URL`.
3. Run:
   ```bash
   npm ci
   npx prisma db push
   npm run db:seed
   npm run build
   pm2 start npm --name "suvarna-shilpi" -- start
   ```
4. Proxy port `3000` behind Nginx with Let's Encrypt SSL.
