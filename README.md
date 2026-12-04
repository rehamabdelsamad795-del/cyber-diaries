# Cyber Diaries — Starter Project

A security-first starter for the Cyber Diaries graduation project.

## Stack
- Frontend: Next.js 14 + TypeScript
- Backend: ASP.NET Core Minimal API (.NET 10)
- Database: PostgreSQL 16 + EF Core 10
- Authentication: opaque, server-side sessions stored as SHA-256 token hashes
- UI: dark neon/glassmorphism, responsive Arabic/English shell, custom non-smiling mascots

## Prerequisites
- Node.js 20+
- .NET 10 SDK
- Docker Desktop / Docker Engine + Docker Compose

## Start PostgreSQL
```bash
docker compose up -d postgres
```

## Start the API
```bash
cd backend/CyberDiaries.Api
cp appsettings.Development.example.json appsettings.Development.json
dotnet restore
dotnet tool install --global dotnet-ef --version 10.*
dotnet ef migrations add InitialCreate
dotnet ef database update
dotnet run
```
The API listens on `http://localhost:5080` in the default launch profile. For local development only, cookies are not marked Secure; production MUST use HTTPS and Secure cookies.

## Start the frontend
In another terminal:
```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```
Open http://localhost:3000.

The Next.js rewrite proxies `/api/*` to the ASP.NET API, so browser requests remain same-origin.

## First run
1. Open `/register` and create a student account.
2. Sign in at `/login`.
3. The dashboard is available at `/dashboard`.
4. Public registration can ONLY create the Student role. Instructor/Admin provisioning must be done by a trusted administrative process.

## Security notes
- Passwords are hashed with ASP.NET Core `PasswordHasher<TUser>` (PBKDF2 implementation supplied by the framework).
- Raw session tokens are only sent in an HttpOnly cookie; only SHA-256 hashes are stored in PostgreSQL. Session cookies use SameSite=Lax and are Secure in non-development environments.
- Logout revokes the server-side session.
- Session validation checks the database on every authenticated request.
- CSRF protection uses ASP.NET Core antiforgery tokens on state-changing endpoints.
- Registration/login are rate-limited.
- EF Core LINQ queries are parameterized; database constraints enforce uniqueness.
- Audit events avoid recording passwords, cookies, raw tokens, or other secrets.
- Role checks and ownership checks belong on the API, never only in the UI.
- Production secrets must come from environment variables or a secret manager, never source control.

## Important project boundary
The Lab Service / Docker execution plane is intentionally NOT started by this first scaffold. Do not mount `/var/run/docker.sock` into the web API or expose a privileged Docker endpoint. The later Lab Service must be a separate, least-privileged component implementing per-session containers, namespaces, cgroups, non-root execution, dropped capabilities, seccomp/AppArmor, network restrictions, quotas, expiration, and cleanup.

## Environment variables
Backend:
- `ConnectionStrings__Default`
- `ASPNETCORE_URLS`
- `ASPNETCORE_ENVIRONMENT`
Frontend:
- `API_INTERNAL_URL` (default `http://localhost:5080`)

Before deployment, configure HTTPS, secure cookies, trusted proxy settings, backups, monitoring, and production secrets.
