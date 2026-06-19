# Running this in GitHub Codespaces

This adds a `.devcontainer` config so Codespaces auto-provisions Node 20 +
a real MySQL 8 container and wires up the same local-dev login bypass
described in `LOCAL-SETUP.md`. Nothing here calls Kimi's real OAuth server.

## 1. Push this to a repo

```bash
git init
git add .
git commit -m "UAT automation tool"
gh repo create your-repo-name --private --source=. --push
```
(or create the repo on github.com first, then `git remote add origin ...` and push)

**Use a private repo.** This tool stores website login credentials
(`encryptedPassword` field) for whatever site you point it at. If you ever
use it against a real platform, you don't want that sitting in a public repo
or in shared free-tier infrastructure logs.

## 2. Open it in a Codespace

On the repo page: **Code → Codespaces → Create codespace on main**.

First boot takes a few minutes — it builds the dev container, starts MySQL,
runs `npm install`, downloads the Playwright Chromium browser, and pushes
the database schema automatically (all defined in
`.devcontainer/devcontainer.json`).

## 3. Start the app

In the Codespace terminal:
```bash
npm run dev
```
This repo's `vite.config.ts` is already set to listen on all interfaces
(`host: true`), which Codespaces' port forwarding needs — no extra flag
required.

A "UAT Automation App" notification will pop up for port 3000 — click
**Open in Browser**. Sign in with the local-dev button, same as running it
locally.

## 4. Free tier limits to know

GitHub gives personal accounts 120 core-hours/month free for Codespaces
(60 hours on the default 2-core machine) plus 15 GB storage. Two things
that eat into this without you noticing:
- **Stopped codespaces still bill storage**, not compute. Only deleting one
  stops storage charges.
- **Suspended/idle codespaces still count toward compute** until they
  auto-stop (30 min idle timeout by default).

Stop the codespace when you're done (Codespaces tab → ⋯ → Stop), and delete
it entirely once you're done with the project, not just when you stop using
it for the day.

## Notes on the MySQL setup

The compose file (`.devcontainer/docker-compose.yml`) runs MySQL 8 — same
version constraint as the local setup. Data persists in a Docker volume
across stop/start, but if you delete the codespace, the database goes with
it. Export anything you care about (`mysqldump`) before deleting.

One more thing specific to this setup: because it uses a custom dev
container (the MySQL service + custom base image) rather than GitHub's
default Codespaces image, it counts more heavily against your 15 GB storage
quota than a typical no-devcontainer codespace would. Worth checking your
usage occasionally under Settings → Billing → Codespaces if you're running
this for weeks at a time.
