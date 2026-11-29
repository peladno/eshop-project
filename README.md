# KOVA E-Commerce

Full-stack e-commerce platform split cleanly into `client/` (React 19 + TypeScript + Tailwind CSS v4 + Zustand) and `server/` (Express + MongoDB + Passport + Socket.io).

## Project Structure

- `client/` — Frontend SPA built with Vite, React 19, TypeScript, Tailwind CSS v4 (Light & Dark themes), Zustand v5, React Hook Form + Zod, and custom skeleton/spinner loaders.
- `server/` — Node.js / Express REST & WebSocket API backed by MongoDB and Mongoose.

## Getting Started

### 1. Frontend (`client/`)

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

Or from the repository root:

```bash
npm run dev:client
npm run build
```

### 2. Backend (`server/`)

```bash
cd server
npm install
npm start
```

## API Documentation

[Postman Documentation](https://documenter.getpostman.com/view/21533137/2s8YerMs3d)

## Author

- GitHub: [Peladno](https://github.com/peladno)
- LinkedIn: [JavierP](https://www.linkedin.com/in/javier-perez-u/)
- Portfolio: [Link](https://portfoliojavierperez.web.app/)
