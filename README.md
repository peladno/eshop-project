# KOVA E-Commerce

Full-stack TypeScript e-commerce platform split into `client/` (React 19 + Tailwind CSS v4 + Zustand) and `server/` (Express 5 + Supabase Postgres + MVC).

## Project Structure

- `client/` — Frontend SPA built with Vite 6, React 19, TypeScript, Tailwind CSS v4 (Light & Dark themes), Zustand v5, React Hook Form + Zod, and custom skeleton/spinner loaders.
- `server/` — TypeScript MVC REST API built with Express 5, `@supabase/supabase-js` v2, Zod validation, stateless JWT + `bcryptjs` authentication, EJS + Nodemailer notifications, and Vitest + Supertest integration tests.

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

### Quick Make Commands

```bash
make help        # List all commands
make install     # Install server + client dependencies
make dev         # Run both server (:8080) and client (:5173) together
make seed        # Seed 16 sample products into Supabase
make test        # Run server Vitest + Supertest suite
make typecheck   # Type-check client + server
make build       # Build client + server for production
```

## Author

- GitHub: [Peladno](https://github.com/peladno)
- LinkedIn: [JavierP](https://www.linkedin.com/in/javier-perez-u/)
- Portfolio: [Link](https://portfoliojavierperez.web.app/)
