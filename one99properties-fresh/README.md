# One99Properties

Production-ready real estate lead management platform built from scratch in a clean new folder.

## Stack

- Frontend: React + Vite
- Backend platform: Supabase
- Auth: Supabase Auth (email/password)
- Database: Supabase Postgres with RLS
- Storage: Supabase Storage (`property-images`)
- CSV parsing: Papa Parse

## Folder structure

```text
one99properties-fresh/
├── src/
│   ├── app/                # routing, route guards, global styles
│   ├── components/         # reusable public, dashboard, forms, common UI
│   ├── config/             # roles, statuses, navigation
│   ├── context/            # auth + toast providers
│   ├── hooks/              # role helpers
│   ├── lib/                # Supabase client
│   ├── pages/              # public pages + internal dashboard pages
│   ├── services/           # database/storage/auth service layer
│   └── utils/              # formatters and validation
├── supabase/
│   └── schema.sql          # tables, triggers, RPCs, RLS, storage policies
└── .env.example
```

## Features shipped

- Public landing page at `/`
- Public appointment form at `/book-appointment`
- Public property submission at `/list-property`
- Public property browsing at `/properties`
- Protected internal dashboard at `/dashboard`
- Internal appointments queue at `/appointments`
- Lead desk with:
  - manual lead creation
  - CSV upload
  - status/category/property type filters
  - lead detail timeline with notes + history
  - assignment workflow
  - booking value updates
- Reports page for manager/admin
- User management page for admin

## Routing

- `/` -> landing page
- `/login` -> authentication
- `/dashboard` -> protected internal dashboard
- `/dashboard/leads` -> protected lead management
- `/dashboard/leads/:id` -> protected lead detail timeline
- `/list-property` -> public or authenticated
- `/book-appointment` -> public or authenticated
- `/appointments` -> internal-only appointment queue

## Local setup

1. Create a new Supabase project.
2. In Supabase SQL Editor, run [`supabase/schema.sql`](/Users/harshshukla/Documents/New%20project/one99properties-fresh/supabase/schema.sql).
3. In Supabase Storage, confirm the `property-images` bucket exists.
4. Copy `.env.example` to `.env` and set:

```bash
VITE_SUPABASE_URL=your-project-url
VITE_SUPABASE_ANON_KEY=your-anon-key
```

5. Install dependencies:

```bash
npm install
```

6. Start the app:

```bash
npm run dev
```

7. Build for production:

```bash
npm run build
```

## Supabase configuration guide

### 1. Authentication

- Enable Email provider in Supabase Auth.
- Keep email confirmation on if you want controlled staff onboarding.
- Internal users should be invited or created with a valid role in `raw_user_meta_data.role`.

### 2. Roles

Supported roles:

- `channel_partner`
- `staff`
- `manager`
- `admin`
- `rental_team`
- `customer`

The signup screen includes role selection for development, but for production you should allow only `customer` on public signup and manage internal roles from admin or Supabase.

### 3. RLS

The schema includes policies for:

- public property reads
- public appointment submissions
- public property submissions
- internal lead visibility by role
- admin-only user role updates
- internal note/history creation

### 4. Storage

- Bucket: `property-images`
- Public read
- Public upload enabled so anonymous property submissions can upload images

If you want tighter upload control later, move public uploads behind an Edge Function that returns signed upload URLs.

### 5. Seed users

You can create internal users from Supabase Auth and then update their `role` in `public.users`.

Example roles:

- sales manager -> `manager`
- front desk executive -> `staff`
- rental desk member -> `rental_team`
- business partner -> `channel_partner`

## Production notes

- The landing page and dashboard are intentionally visually distinct.
- All Supabase logic lives in service modules, not directly in page components.
- The current code is frontend-first; no separate custom server is required.
- If you deploy on Netlify or Vercel, add the two `VITE_SUPABASE_*` environment variables in the deployment settings.
