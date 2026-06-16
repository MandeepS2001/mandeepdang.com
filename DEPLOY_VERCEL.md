# Deploy mandeepdang.com on Vercel

Your app is a standard **Next.js 15** project. Build command: `npm run build` (already verified locally).

## 1. Push the code GitHub will deploy

Vercel deploys from a Git branch (usually `main`).

- Merge your feature branch into `main` if needed, then:
  ```bash
  git checkout main && git pull
  git merge cursor/guestbook-rss-dark-mode-security-ui   # if that’s the branch with your work
  git push origin main
  ```

## 2. Create the Vercel project

1. Go to [vercel.com](https://vercel.com) → **Add New…** → **Project**.
2. **Import** the GitHub repo `MandeepS2001/mandeepdang.com` (install the Vercel GitHub app if prompted).
3. **Framework preset:** Next.js (auto-detected).
4. **Build command:** `npm run build` (default).
5. **Output:** leave default (Next handles this).
6. **Install command:** `npm install` (default).

Do **not** deploy until step 3 is done (env vars), or redeploy after adding them.

## 3. Environment variables (Production)

In the project → **Settings** → **Environment Variables**, add for **Production** (and Preview if you want admin on preview URLs):

| Name | Value | Notes |
|------|--------|--------|
| `ADMIN_SECRET` | Long random string (16+ characters) | Required for `/admin` sessions in production. |
| `ADMIN_USERNAME` | Your admin username | No default in production. |
| `ADMIN_PASSWORD` | Strong password (8+ characters) | No default in production. |
| `NEXT_PUBLIC_SITE_URL` | `https://mandeepdang.com` | RSS + Open Graph + metadata base URL. |

Then **Deploy** (or **Redeploy** from the Deployments tab).

## 4. Connect the domain `mandeepdang.com`

1. In Vercel: project → **Settings** → **Domains**.
2. Add **`mandeepdang.com`** and **`www.mandeepdang.com`**.
3. Vercel shows **exact DNS records** (copy them from there first). The notes below are only orientation; the Vercel UI wins if anything differs.

### Option A — Keep DNS at **Squarespace** (common)

Use this if your domain is registered with Squarespace and you want to keep managing DNS in the Squarespace dashboard (e.g. you use **Google Workspace** email there and need to preserve **MX** / **TXT** records).

1. Open **[domains.squarespace.com](https://domains.squarespace.com)** (or **Account dashboard** → **Domains**).
2. Click **`mandeepdang.com`** → **DNS** / **DNS settings** (wording varies).
3. Under **Custom records** (or **Records**), add the records **Vercel lists** for your project. Usually that means:
   - **Root / apex** (`@` or blank host): type and value Vercel shows (often **A** to a Vercel IP, or **ALIAS** if Squarespace offers it for the apex).
   - **`www`**: **CNAME** pointing to the hostname Vercel gives (often `cname.vercel-dns.com` or a project-specific `*.vercel-dns.com` target).
4. **Remove or edit conflicting records** that still point the domain at a Squarespace site or parking page (old **A** / **CNAME** for `@` or `www`). Only one “winner” should exist for the apex and for `www`, or DNS will behave unpredictably.
5. Save. Propagation is often **minutes**, sometimes up to **24–48 hours**.

Squarespace’s own guide for custom DNS: [Managing DNS for a Squarespace domain](https://support.squarespace.com/hc/en-us/articles/360002101888-Adding-DNS-records-to-your-domain) (path may redirect; search their Help Center for *DNS records* and your domain product).

### Option B — **Vercel nameservers** (simplest for “just this site”)

1. In Vercel, when you add the domain, choose to use **Vercel DNS** if offered, or note the nameservers (commonly **`ns1.vercel-dns.com`** and **`ns2.vercel-dns.com`** — confirm in the UI).
2. In Squarespace: domain → **Nameservers** (or **Use custom nameservers**) → enter **only** Vercel’s nameservers.
3. After this, **all DNS** (including email) is edited in **Vercel**, not Squarespace. If you use **Google Workspace** or other email, you must add the same **MX** (and any **SPF/DKIM TXT**) records again in Vercel’s DNS panel, or email will stop working.

### After DNS is set

4. Wait for **DNS** and **SSL** to show as valid in Vercel (minutes to a few hours).
5. Set a **primary domain** (e.g. apex vs `www`) in the Domains UI so the other hostname redirects cleanly.

## 5. After go-live — quick checks

- `https://mandeepdang.com` loads.
- `https://mandeepdang.com/feed.xml` returns RSS.
- `https://mandeepdang.com/admin` — login with production credentials.
- Journal **reactions** and **guestbook** use files under `data/` on the serverless filesystem: **counts and pending messages can reset** when the function cold-starts unless you persist elsewhere (e.g. commit `data/guestbook.json` / `data/reactions.json` after local moderation, or later move to Vercel KV / Blob / a database). Site **content** from `data/content.json` is baked into deploys from Git — edit locally or in admin + commit + push for durable changes.

## 6. Optional: deploy from the CLI

```bash
npm i -g vercel
cd /path/to/mandeepdang.com
vercel login
vercel link    # link to the Git project
vercel --prod  # production deploy (still set env vars in the dashboard)
```

The Git integration is usually easier for ongoing deploys on every push to `main`.
