# mandeepdang.com

Personal portfolio (Next.js App Router).

## Security (production)

Set these in your host (e.g. Vercel → Settings → Environment Variables):

| Variable | Notes |
|----------|--------|
| `ADMIN_SECRET` | Random string, **at least 32 characters** (e.g. `openssl rand -base64 48`). Signs the admin session cookie. |
| `ADMIN_USERNAME` | Admin login username (no default in production). |
| `ADMIN_PASSWORD` | Strong password, **at least 12 characters** (no default in production). |

Without them, `/admin` login returns **503** and content APIs stay locked down.

**Important:** On **production** (e.g. Vercel), login **only** accepts `ADMIN_USERNAME` / `ADMIN_PASSWORD` from the host — there are **no** hard-coded production credentials.

For **local** dev (`NODE_ENV !== "production"`), if you omit those env vars, the app falls back to **`admin` / `local-dev-password`** (override in `.env.local`). Copy `.env.example` to `.env.local` and set your own values when you prefer.

### What's protected

- **Admin login:** constant-time credential check, 5 failed attempts per visitor (30 overall) per 15 minutes, 12-hour `__Host-` session cookie (HttpOnly, Secure, SameSite=Strict). Sessions are bound to the current credentials, so changing `ADMIN_USERNAME`, `ADMIN_PASSWORD` or `ADMIN_SECRET` signs everyone out.
- **APIs:** every state-changing route rejects cross-site requests (Origin check), caps body size and returns `Cache-Control: no-store`.
- **Content:** links must be `https://`, `mailto:`, `tel:` or site paths; images must be site paths. Unsafe values are rejected on save and stripped on read.
- **Uploads:** type checked by file signature; the extension comes from the verified type and the name is randomised.
- **Contact form:** honeypot, minimum fill time, 5 messages per visitor and 40 overall per hour; message contents are never logged.
- **Headers:** strict CSP (same-origin only), HSTS with preload, frame denial, COOP, Permissions-Policy, no `X-Powered-By`. `/admin`, `/api` and `/tap` are `noindex`.
- **Disclosure:** `/.well-known/security.txt`.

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
