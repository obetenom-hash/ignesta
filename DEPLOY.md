# Deploying Ignesta (free: Vercel + Neon)

The app runs on **Vercel** (free Hobby plan) with a **Neon** Postgres database
(free tier). Admin-uploaded images are stored in the database, so there is no
filesystem dependency and nothing to pay for at low volume.

| Piece | Service | Free tier |
| --- | --- | --- |
| App hosting | Vercel (Hobby) | plenty for this site |
| Database | Neon Postgres | 0.5 GB storage |
| Image uploads | stored in Postgres, served by `/api/media/[id]` | counts toward the 0.5 GB |

---

## 1. Create the Neon database

1. Sign up at <https://neon.tech> → **New Project** (pick a region near your
   customers, e.g. `AWS eu-central-1` for Nigeria/Europe).
2. In the project, click **Connect**. In the connection dialog choose the
   **Prisma** preset. It shows two strings — copy both:
   - `DATABASE_URL` — the **pooled** URL (host contains `-pooler`)
   - `DIRECT_URL` — the **unpooled** URL
3. Keep them handy for step 3.

## 2. Import the project into Vercel

1. Sign up at <https://vercel.com> with GitHub.
2. **Add New… → Project** → import `obetenom-hash/ignesta`.
3. Framework preset: **Next.js** (auto-detected). Leave build settings as-is —
   [`vercel.json`](vercel.json) already sets the build command to
   `npm run vercel-build`, which runs migrations + first-run seed + build.
4. **Do not deploy yet** — add the environment variables first (next step), or
   let the first deploy fail and add them after.

## 3. Environment variables (Vercel → Project → Settings → Environment Variables)

Add each for **Production** (and Preview, if you want preview deploys to work):

| Key | Value |
| --- | --- |
| `DATABASE_URL` | Neon **pooled** connection string (from step 1) |
| `DIRECT_URL` | Neon **unpooled** connection string (from step 1) |
| `JWT_SECRET` | a long random string — `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `SITE_URL` | your Vercel URL, e.g. `https://ignesta.vercel.app` (update after adding a domain) |
| `GMAIL_USER` | `ignestanaturalhairsalon@gmail.com` |
| `GMAIL_APP_PASSWORD` | a **fresh** Gmail App Password (see step 6) |
| `ADMIN_NOTIFICATION_EMAIL` | `ignestanaturalhairsalon@gmail.com` |
| `INFOBIP_BASE_URL` | `k95618.api.infobip.com` (or blank to disable SMS) |
| `INFOBIP_API_KEY` | a **fresh** Infobip API key (see step 6) |
| `INFOBIP_SENDER_ID` | `ServiceSMS` |

Then **Deployments → Redeploy**.

## 4. What the first deploy does automatically

`npm run vercel-build`:

1. `prisma migrate deploy` — creates all tables in Neon.
2. `node scripts/db-bootstrap.mjs` — because there is no admin account yet, runs
   the seed once (service catalogue, stylists, products, reviews, admin user).
   On every later deploy this step sees an existing admin and **skips**, so
   customer bookings/orders/messages are never wiped.
3. `next build`.

## 5. Log in and secure the admin account

1. Open `https://<your-app>.vercel.app/admin/login`
2. Sign in with the seeded credentials: `admin@ignesta.com` / `Ignesta@2026`
3. **Change the password immediately** from the dashboard.
4. Upload a product image somewhere in the dashboard to confirm image upload +
   display works.

## 6. Rotate the shared secrets

The Gmail App Password and Infobip key that were in the local `.env` should be
regenerated — anyone who has seen the project folder has them:

- **Gmail App Password:** <https://myaccount.google.com/apppasswords> — delete the
  old, create a new one, put it in Vercel (step 3).
- **Infobip API key:** Infobip portal → Settings → API Keys — revoke old, create
  new, put it in Vercel.

## 7. Custom domain

Vercel → **Settings → Domains** → add your domain and set the DNS records it
shows. Then update `SITE_URL` to the new domain and redeploy.

---

## Local development

Local dev now needs Postgres too. Easiest: use the **same Neon project** (or
create a Neon *branch* for dev).

```bash
cp .env.example .env       # then paste your Neon URLs + secrets into .env
npx prisma migrate deploy  # or: npx prisma migrate dev
npx prisma db seed         # first time only
npm run dev
```

## Notes & limits

- **Neon free tier is 0.5 GB.** Static images under `public/gallery` and
  `public/media` don't count (they ship with the code). Only admin uploads go
  into the database — at ~1–3 MB each that's room for a few hundred photos. If
  you outgrow it, move uploads to a blob store (Vercel Blob / Cloudinary).
- **Upload size cap is 4 MB** (`app/api/admin/upload/route.ts`) to stay under
  Vercel's serverless response limit.
- **Neon auto-suspends** the database after ~5 min idle on the free plan; the
  first request after that waits ~1 s while it wakes. Fine for a salon site.
- `next` warns that `middleware` is deprecated in favour of `proxy` — cosmetic;
  migrate later with `npx @next/codemod@canary middleware-to-proxy .`.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| Build fails: `URL must start with the protocol postgresql://` | `DATABASE_URL` / `DIRECT_URL` not set in Vercel, or still pointing at SQLite. |
| Build fails in `prisma migrate deploy` with a TLS/timeout error | Use the exact strings from Neon's **Prisma** connect preset; the pooled one must keep `?sslmode=require&pgbouncer=true`. |
| Images upload but show broken | Check `/api/media/<id>` returns the image directly (open it in a new tab). |
| `JWT_SECRET is not configured` on admin pages | Add `JWT_SECRET` env var and redeploy. |
| Emails not sending | `GMAIL_APP_PASSWORD` must be an App Password (2FA on the Gmail account required), not the login password. |
