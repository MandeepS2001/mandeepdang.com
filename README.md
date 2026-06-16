# mandeepdang.com

Personal portfolio (Next.js App Router).

## Security (production)

Set these in your host (e.g. Vercel → Settings → Environment Variables):

| Variable | Notes |
|----------|--------|
| `ADMIN_SECRET` | Random string, **at least 16 characters**. Signs the admin session cookie. |
| `ADMIN_USERNAME` | Admin login username (no default in production). |
| `ADMIN_PASSWORD` | Strong password, **at least 8 characters** (no default in production). |

Without them, `/admin` login returns **503** and content APIs stay locked down.

**Important:** On **production** (e.g. Vercel), login **only** accepts `ADMIN_USERNAME` / `ADMIN_PASSWORD` from the host — there are **no** hard-coded production credentials.

For **local** dev (`NODE_ENV !== "production"`), if you omit those env vars, the app falls back to **`admin` / `local-dev-password`** (override in `.env.local`). Copy `.env.example` to `.env.local` and set your own values when you prefer.

## Deploy

Connect the repo to Vercel, add the env vars above, and deploy. Admin file uploads write under `public/photos/` — on serverless hosts that filesystem is ephemeral; prefer committing images or using external storage for production.

## Guestbook & reactions

- **`/guestbook`** — visitors post messages (honeypot + rate limit). **`data/guestbook.json`** stores entries; approve/remove in **Admin → Guestbook**.
- **Journal reactions** — emoji tallies in **`data/reactions.json`**; one vote per emoji per post per browser (HttpOnly cookie). On Vercel, counts reset unless you persist that file (e.g. commit after local moderation) or move storage to KV/Blob later.
- **RSS** — subscribe at **`/feed.xml`**. Set **`NEXT_PUBLIC_SITE_URL`** for correct absolute links in the feed and metadata.

## NFC / digital card

- **`/tap`** — hidden from the main nav; point your NFC tag at `https://<your-domain>/tap` (set **`NEXT_PUBLIC_SITE_URL`** so QR codes and the vCard use the right host).
- **QR codes** — two high-contrast codes: **Portfolio** (main site) and **This card** (this `/tap` URL, including allowed query params).
- **Copy** — email and phone rows include a **Copy** strip (clipboard API + `execCommand` fallback for older WebViews).
- **Query params** (optional context banner + echoed only in the “This card” QR). Allowed keys: **`from`**, **`at`**, **`event`**. Values are sanitized (stripped tags, length cap). Example:  
  `https://mandeepdang.com/tap?from=Monash%20careers%20fair`  
  Shows a yellow context strip and encodes the same query on the “This card” QR so the next person sees the same context.
- **`/tap/vcard`** — download contact (`.vcf`). Metadata on `/tap` uses **`noindex`** (URL is still public if shared).

## Dark mode

Moon/sun toggle in the nav; preference is saved in **`localStorage`**. Uses the `html.dark` class and CSS variables in `globals.css`.

## Featured project

Choose **Featured on home** in **Admin → Projects**; copy labels live under **Admin → Vibes** (guestbook + featured section titles).
