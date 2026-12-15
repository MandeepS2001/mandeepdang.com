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

Connect the repo to Vercel, add the env vars above, and deploy. Admin file uploads (project screenshots) write under `public/photos/` — on serverless hosts that filesystem is ephemeral; prefer committing images or using external storage for production.

## Contact form

The **Contact** section on the home page posts to `/api/contact`, which emails the message to you through [Resend](https://resend.com) with the sender's address as *reply-to*, so you can just hit Reply.

1. Create a free Resend account and **verify the `mandeepdang.com` domain** (Resend gives you DNS records to add).
2. Create an API key.
3. In Vercel → Settings → Environment Variables, add:

| Variable | Value |
|----------|-------|
| `RESEND_API_KEY` | the key from step 2 |
| `CONTACT_FROM_EMAIL` | e.g. `Portfolio <contact@mandeepdang.com>` (any address on the verified domain) |
| `CONTACT_TO_EMAIL` | optional, defaults to `md@mandeepdang.com` |

Until `RESEND_API_KEY` is set, the form tells visitors to email you directly. Spam protection: a hidden honeypot field, a minimum time-to-submit, and a limit of 5 messages per visitor per hour.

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

Choose **Featured on home** in **Admin → Projects**; copy labels live under **Admin → Vibes**.
