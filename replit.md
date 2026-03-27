# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Store Rating Platform with role-based access control.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Auth**: JWT (jsonwebtoken + bcryptjs)
- **Frontend**: React + Vite, shadcn/ui, Tailwind CSS, Wouter routing

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   └── store-rating/       # React frontend (Store Rating Platform)
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts
│   └── src/seed.ts         # Database seeding script
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## Application: Store Rating Platform

A full-stack web app for rating stores. Three user roles:
- **Admin**: Dashboard stats, manage users and stores
- **Store Owner**: View their store's average rating and who rated them
- **Normal User**: Browse stores, search, sort, and submit/update ratings (1-5 stars)

### Demo Accounts (seeded)
- Admin:       admin@example.com / Admin@123
- Store Owner: owner@coffeeshop.com / Owner@123
- Store Owner: owner@riverside.com / Owner@123
- Normal User: john@example.com / User@1234
- Normal User: jane@example.com / User@1234

### Frontend Pages
- `/login` — Login page (role-based redirect)
- `/signup` — Signup (normal users only)
- `/stores` — Store listing with search, sort, and star rating
- `/owner/dashboard` — Store owner dashboard with ratings table
- `/admin/dashboard` — Admin stats cards
- `/admin/users` — User management with filters + add user
- `/admin/users/:id` — User detail page
- `/admin/stores` — Store management with add store

### Backend API Routes
- `POST /api/auth/login` — Login
- `POST /api/auth/signup` — Signup
- `GET /api/auth/me` — Current user
- `POST /api/auth/change-password` — Change password
- `GET /api/admin/stats` — Dashboard stats (admin)
- `GET /api/admin/users` — List users with filters (admin)
- `POST /api/admin/users` — Create user (admin)
- `GET /api/admin/users/:id` — User details (admin)
- `GET /api/stores` — List stores with search/sort
- `POST /api/stores` — Create store (admin)
- `GET /api/stores/:id` — Store details
- `GET /api/stores/:id/ratings` — Store ratings
- `POST /api/ratings` — Submit/update rating
- `GET /api/owner/dashboard` — Owner dashboard data

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references.

## Packages

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server with JWT auth, bcrypt password hashing.

### `artifacts/store-rating` (`@workspace/store-rating`)

React + Vite frontend with shadcn/ui, Tailwind, Wouter routing, React Query.

### `lib/db` (`@workspace/db`)

Database schema: users (with role enum), stores, ratings tables.

- `pnpm --filter @workspace/db run push` — push schema to DB

### `lib/api-spec` (`@workspace/api-spec`)

OpenAPI 3.1 spec and Orval codegen config.

- `pnpm --filter @workspace/api-spec run codegen` — regenerate client

### `scripts` (`@workspace/scripts`)

- `pnpm --filter @workspace/scripts run seed` — seed demo data
