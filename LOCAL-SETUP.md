# Running this locally, for free — read this first

This app was generated on Kimi's AI app-builder platform. Two things in the
original code will NOT work on your machine as-is, and I've already fixed
both in this copy:

1. **Login was wired to Kimi's real OAuth server** (needs an `APP_ID` /
   `APP_SECRET` you don't have). I added a local-only login bypass
   (`api/kimi/dev-auth.ts`) that creates a fake local user and signs you in
   instantly, no external auth call. The "Sign in" button on the login page
   now calls `/api/dev-login` instead of redirecting to Kimi.

2. **`package-lock.json` pointed at a private npm mirror** (`npm.mirrors.msh.team`)
   used by Kimi's build servers. That mirror isn't reachable from outside
   their infrastructure — `npm install` would hang/fail on it. I deleted
   and regenerated the lockfile against the public npm registry.

Do not deploy this bypassed-auth version anywhere public. It's for local
testing only — anyone who hits `/api/dev-login` becomes a logged-in admin.

---

## What you need installed

- **Node.js 20+** (download from nodejs.org, free)
- **MySQL 8** — NOT MariaDB. I tested this against MariaDB first and the
  schema migration fails (MariaDB rejects the `serial AUTO_INCREMENT` SQL
  that Drizzle generates; real MySQL 8 accepts it). Two free ways to get it:
  - **Easiest: Docker Desktop** (free) → one command, no system install
  - **Or: MySQL Community Server** installed directly (free, official installer)

## Setup steps

### 1. Get MySQL 8 running

**Option A — Docker (recommended, cleanest):**
```bash
docker run --name uat-mysql -e MYSQL_ROOT_PASSWORD=password \
  -e MYSQL_DATABASE=uat_testing -p 3306:3306 -d mysql:8
```

**Option B — native install:** install MySQL Community Server 8.0, then:
```sql
CREATE DATABASE uat_testing;
```
(use whatever root password you set during install)

### 2. Match the `.env` file to your MySQL credentials

Open `.env` in this folder. The `DATABASE_URL` is already set to:
```
mysql://root:password@localhost:3306/uat_testing
```
If you used Docker with the command above, this works unchanged. If you
installed MySQL natively with a different password, edit this line to match.

### 3. Install dependencies
```bash
npm install
```

### 4. Push the database schema (creates all tables)
```bash
npm run db:push
```
Press "Yes" if it asks to confirm creating tables.

### 5. Start the app
```bash
npm run dev
```
Open **http://localhost:3000**, click **"Sign in (local dev)"**. You're in,
logged in as an admin user.

### 6. (Only if you use the AI test-runner / Playwright execution feature)
The first `npm install` should auto-download Chromium for Playwright. If
test execution fails with a "browser not found" error, run:
```bash
npx playwright install chromium
```

---

## If you later get real Kimi credentials

Revert `src/pages/Login.tsx` and `api/boot.ts` to call Kimi's OAuth flow
again (git diff against the original zip will show you exactly what changed),
and fill in the real `APP_ID`, `APP_SECRET`, `KIMI_AUTH_URL`, `KIMI_OPEN_URL`
in `.env`.
