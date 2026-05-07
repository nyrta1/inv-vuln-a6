# EduManage — Education Management Frontend

Production-style Next.js 15 frontend for the FastAPI Education Management API.

## Stack

- **Next.js 15** (App Router) + **React 19** + **TypeScript**
- **TailwindCSS** + **shadcn/ui** primitives
- **TanStack Query** (server state) + **Axios** (HTTP)
- **Zustand** (auth store, persisted)
- **React Hook Form** + **Zod** (forms & validation)
- **Framer Motion** (page + nav animations)
- **next-themes** (dark/light)
- **Sonner** (toasts), **Recharts** (charts), **lucide-react** (icons)

## Features

- JWT auth with **automatic refresh-token interceptor**
- **Role-based routing** via Next.js route groups: `(auth)`, `(applicant)`, `(student)`, `(teacher)`, `(admin)`, shared `(app)`
- Client-side **route guards** (`AuthGuard`) per role
- **Sidebar + topbar** layout with role-aware navigation
- Tables, cards, charts, dialogs, badges, skeleton loaders, toast notifications
- Responsive, polished enterprise SaaS look
- Dark/light mode toggle

## Pages

| Path                           | Roles            |
| ------------------------------ | ---------------- |
| `/login`, `/register`          | Public           |
| `/application`, `/application-status` | APPLICANT |
| `/dashboard`                   | STUDENT, TEACHER, ADMIN (renders role-specific view) |
| `/grades`, `/profile`          | STUDENT          |
| `/grades/new`, `/grades/manage`| TEACHER          |
| `/applications`, `/users`, `/audit` | ADMIN       |

## Architecture

```
src/
  app/                   # Next.js App Router (route groups for roles)
  components/
    ui/                  # shadcn primitives
    layout/              # Sidebar, Topbar, AppShell, PageHeader, StatCard
    charts/              # Recharts wrappers
  features/              # (reserved for feature-scoped composition)
  hooks/                 # use-auth, etc.
  lib/                   # utils, jwt, storage
  providers/             # QueryProvider, ThemeProvider, AuthGuard
  services/              # axios client + API service modules
  store/                 # Zustand auth store
  types/                 # Shared API types
```

## Getting started

```bash
cp .env.local.example .env.local
# edit NEXT_PUBLIC_API_BASE_URL to point at your FastAPI instance

npm install --legacy-peer-deps
npm run dev
# -> http://localhost:3000
```

The API base URL defaults to `http://localhost:8000`. Configure via
`NEXT_PUBLIC_API_BASE_URL` in `.env.local`.

## Docker

```bash
docker compose up --build
```

The frontend will be reachable on `http://localhost:3000`.

> The compose file forwards `NEXT_PUBLIC_API_BASE_URL` from your shell.
> When the FastAPI backend is running on the **host** (not in compose), use
> `NEXT_PUBLIC_API_BASE_URL=http://host.docker.internal:8000 docker compose up`.

## Auth flow

1. **Login** — `POST /login` returns `access_token` + `refresh_token`. Stored in `localStorage` and reflected in Zustand store. User payload decoded from JWT (`role`, `user_id`, `email`).
2. **Authorization header** — Axios request interceptor attaches `Bearer <access_token>` to every request.
3. **Refresh** — On any `401`, the response interceptor calls `POST /refresh` once with the refresh token and replays the original request. Concurrent 401s are queued.
4. **Logout** — Calls `POST /logout` and clears tokens + store, redirects to `/login`.
5. **Guards** — `AuthGuard` blocks rendering until Zustand has rehydrated; mismatched role → `/forbidden`; unauthenticated → `/login?redirect=…`.

## Notes on backend coverage

The provided OpenAPI spec exposes only:
- `/register`, `/login`, `/refresh`, `/logout`
- `/applications` (POST), `/applications/{id}/approve|reject`
- `/grades` (POST), `/grades/me`

Pages that need endpoints not yet exposed (admin user list, full applications list, teacher's own grade list, audit log) render with clearly-labeled stub data. Wire them up by extending `src/services/*.service.ts` once the endpoints land.
