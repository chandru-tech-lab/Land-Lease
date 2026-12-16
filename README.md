# TerraLease — Land Lease Marketplace

A full-stack **Land Lease Marketplace** built with **Next.js (App Router, TypeScript)**, **Tailwind CSS**, **Supabase (PostgreSQL, Auth, Storage)**, and **Leaflet / OpenStreetMap** — using 100% free-tier services with zero paid API keys.

## Features
- **Landowner Flow**: Supabase Auth & profile management, 5-step **List Land Wizard** with interactive OpenStreetMap pin picker and `land-media` file uploads, plus a **Landowner Dashboard** to track views, schedule site visits, approve lease terms, message applicants, and print a **Digital Lease Agreement Summary**.
- **Tenant Flow**: Filterable **Explore & Search** page with **Grid View** and **Interactive Map View** (custom price pins), **Land Detail** page with **Lease Cost Calculator**, **Request Lease / Book Site Visit** modal, and **Tenant Dashboard** with status pipeline (`Inquiry Sent` → `Site Visit Scheduled` → `Approved` → `Active Lease`), inquiry threads, and saved lands.
- **Admin Verification (`/admin`)**: Protected route (`NEXT_PUBLIC_ADMIN_EMAIL` or `role = 'admin'`) to inspect uploaded ownership documents and toggle `is_verified` / `published`.

---

## Step-by-Step Free Setup

### 1. Create a Free Supabase Project
1. Go to [supabase.com](https://supabase.com) and create a free account and project.
2. Open **SQL Editor** in your Supabase dashboard, paste the contents of [`supabase/schema.sql`](./supabase/schema.sql), and click **Run**.
   - This creates all 5 tables (`profiles`, `land_listings`, `lease_applications`, `messages`, `saved_lands`), RLS policies, triggers, the `land-media` public storage bucket, and 6 realistic seed listings.
3. Verify under **Storage** that the `land-media` bucket exists and is set to **Public**.
4. Go to **Project Settings → API** and copy your **Project URL** and **anon public key**.

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Fill in your values:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
NEXT_PUBLIC_ADMIN_EMAIL=your-admin-email@example.com
```

### 3. Run Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Deploy to Vercel for Free
1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Go to [vercel.com](https://vercel.com), click **Add New Project**, and import your repository.
3. Add the three environment variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_ADMIN_EMAIL`) in Vercel's **Environment Variables** settings.
4. Click **Deploy**. Vercel's Hobby tier hosts Next.js App Router applications for free.
