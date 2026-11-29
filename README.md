# KOVA E-Commerce

Full-stack TypeScript e-commerce platform split into `client/` (React 19 + Tailwind CSS v4 + Zustand) and `server/` (Express 5 + Supabase Postgres + MVC).

## Project Structure

- `client/` — Frontend SPA built with Vite 6, React 19, TypeScript, Tailwind CSS v4 (Light & Dark themes), Zustand v5, React Hook Form + Zod, and custom skeleton/spinner loaders.
- `server/` — TypeScript MVC REST & Socket.io server built with Express 5, `@supabase/supabase-js` v2, Zod validation, stateless JWT + `bcryptjs` authentication, EJS + Nodemailer notifications, and Vitest + Supertest integration tests.

## Getting Started

### 1. Database & Backend (`server/`)

1. Run [001_initial_schema.sql](server/supabase/migrations/001_initial_schema.sql) (and optional [seed.sql](server/supabase/seed.sql)) in your Supabase SQL Editor.
2. Configure environment variables:
   ```bash
   cd server
   cp .env.example .env
   npm install
   npm run dev
   ```

### 2. Frontend (`client/`)

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

### Root Helper Scripts

```bash
npm run dev:client
npm run dev:server
npm run typecheck
npm run test:server
npm run build
```

## Author

- GitHub: [Peladno](https://github.com/peladno)
- LinkedIn: [JavierP](https://www.linkedin.com/in/javier-perez-u/)
- Portfolio: [Link](https://portfoliojavierperez.web.app/)
