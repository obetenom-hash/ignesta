# Deploying Ignesta to Render

The app runs as a single Node web service with a **persistent disk** that holds:

- the SQLite database — `/var/data/prod.db`
- admin-uploaded images — `/var/data/uploads` (symlinked to `public/uploads`)

A persistent disk requires Render's **Starter plan** ($7/mo) or higher. The Free
plan has an ephemeral filesystem and will lose the database on every deploy.

Everything is described in [`render.yaml`](render.yaml) (a Render Blueprint), so
most of the setup is automatic.

---

## 1. Push the latest code

```bash
git add -A
git commit -m "Add Render deployment config"
git push origin main
```

## 2. Create the service from the Blueprint

1. Go to <https://dashboard.render.com> → **New** → **Blueprint**.
2. Connect the GitHub repo `obetenom-hash/ignesta`.
3. Render reads `render.yaml` and shows one service, `ignesta-store`, with a
   1 GB disk. Approve it.
4. It will start the first build. It will **fail or run with placeholder values**
   until you add the environment variables in the next step — that's expected.

## 3. Set environment variables

In the Render dashboard: **ignesta-store → Environment**. These are marked
`sync: false` in the blueprint so they are not stored in git:

| Key | Value |
| --- | --- |
| `SITE_URL` | Your public URL, e.g. `https://ignesta.com` (no trailing slash). Used to build links inside notification emails. |
| `GMAIL_USER` | `ignestanaturalhairsalon@gmail.com` |
| `GMAIL_APP_PASSWORD` | A **new** Gmail App Password (see step 5) |
| `ADMIN_NOTIFICATION_EMAIL` | Where admin alerts are sent (can equal `GMAIL_USER`) |
| `INFOBIP_BASE_URL` | e.g. `k95618.api.infobip.com` (host only). Leave blank to disable SMS. |
| `INFOBIP_API_KEY` | A **new** Infobip API key (see step 5) |
| `INFOBIP_SENDER_ID` | e.g. `ServiceSMS` |

Already handled automatically by the blueprint (do not set manually):
`DATABASE_URL`, `UPLOADS_DIR`, `JWT_SECRET`, `NODE_ENV`, `NODE_VERSION`.

Click **Save** — Render redeploys.

## 4. First deploy: what happens automatically

- **Build:** `npm ci` → `prisma generate` → `next build`
- **Pre-deploy:** `prisma migrate deploy` creates the database and tables, then
  the seed runs **once** (only because there is no admin account yet) to load the
  service catalogue, stylists, products and the admin user.
- **Start:** `public/uploads` is linked to the disk, then `next start`.

On later deploys the seed is skipped, so customer bookings, orders and messages
are never wiped.

## 5. Rotate the secrets (important)

The credentials currently in the local `.env` file are known to anyone who has
seen the repo folder. Before going live, generate fresh ones and put the new
values in Render (step 3), not in `.env`:

- **Gmail App Password:** <https://myaccount.google.com/apppasswords> — delete the
  old one, create a new one for "Ignesta Render".
- **Infobip API key:** Infobip portal → Settings → API Keys — revoke the old key,
  create a new one.
- **`JWT_SECRET`:** already auto-generated fresh by Render; nothing to do.

## 6. Log in and lock down the admin account

1. Visit `https://<your-app>.onrender.com/admin/login`
2. Log in with the seeded credentials: `admin@ignesta.com` / `Ignesta@2026`
3. Change the password immediately from the dashboard.

## 7. Custom domain

**ignesta-store → Settings → Custom Domains** → add your domain and follow the
DNS instructions. Then update `SITE_URL` to match and redeploy.

---

## Backups

The SQLite file lives on the Render disk. To download a copy:

- Render dashboard → **ignesta-store → Shell**:
  ```bash
  cp /var/data/prod.db /var/data/backup-$(date +%F).db
  ```
- Or use Render's disk snapshot feature (Settings → Disks).

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| Build fails on `tailwindcss` / `typescript` not found | Ensure the build command is `npm ci --include=dev && npm run build` (it is in `render.yaml`). |
| Pages 500 with "JWT_SECRET is not configured" | `JWT_SECRET` env var missing — it should come from the blueprint's `generateValue`. |
| Uploaded images disappear after a deploy | The disk isn't mounted / plan is Free. Confirm the service is on Starter and the disk shows as attached. |
| Emails not sending | `GMAIL_APP_PASSWORD` must be an App Password, not the account password, and 2FA must be on for the Gmail account. |
| `next` warns about `middleware` being deprecated | Cosmetic for now; migrate with `npx @next/codemod@canary middleware-to-proxy .` later. |
