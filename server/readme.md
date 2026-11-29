# KOVA Server (Express 5 + Supabase + TypeScript)

MVC REST backend API backed by Supabase Postgres.

## Setup

1. Create a Supabase project and run:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/seed.sql` (optional sample catalog)
2. Copy `.env.example` to `.env` and fill in `SUPABASE_URL`, `SUPABASE_SECRET_KEY` (plus optional `SUPABASE_PUBLISHABLE_KEY` / `SUPABASE_JWKS_URL`), and `JWT_SECRET`.
3. Run:
   ```bash
   npm install
   npm run dev
   ```
