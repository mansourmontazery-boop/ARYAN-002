---
name: Aryan Enterprise Platform
description: Full enterprise platform with FastAPI backend + React frontend; key quirks for bcrypt, Tailwind v4, and workflow setup
---

## Stack
- Backend: FastAPI + SQLAlchemy + PostgreSQL (port 8000)
- Frontend: React 19 + Vite + Tailwind CSS v4 (port 5000)
- Auth: JWT with bcrypt library directly (NOT passlib)
- Charts: Recharts

## Critical Rules

**bcrypt**: Use `import bcrypt` directly. passlib 1.7.4 is incompatible with bcrypt 5.x (`__about__` missing + 72-byte password errors). auth.py uses `bcrypt.checkpw` / `bcrypt.hashpw` directly.
**Why:** passlib hasn't been updated for bcrypt 5.x API changes.

**Tailwind v4**: `src/index.css` must use `@import "tailwindcss"` — NOT `@tailwind base/components/utilities`. PostCSS config uses `@tailwindcss/postcss` not `tailwindcss`.
**Why:** Tailwind v4 completely changed how it integrates with PostCSS.

**Workflow**: Single "Start application" workflow running `bash start.sh` on port 5000 (webview). Backend starts in background inside start.sh, waits for port 8000, then starts Vite. A separate Backend API workflow on port 8000 fails Replit's port detection even though the server runs fine.
**Why:** Replit port detection for console workflows on port 8000 is unreliable in this environment.

## Seed Credentials
- admin / Admin@123 (superadmin)
- sara.manager / Manager@123
- ali.viewer / Viewer@123
- maryam.user / User@123

## Modules Built
1. Auth (JWT + Replit header support)
2. Users CRUD with pagination/search
3. RBAC (roles + permissions matrix)
4. Multi-tenant (Tenant model, plan tiers)
5. Notifications (broadcast + mark-read)
6. Reports (users/activity/tenants with charts)
7. Analytics Dashboard (AreaChart, PieChart, BarChart)
