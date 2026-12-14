# Cloudflare setup for the featured-player cut-out

The Team Sheet's "Take or choose a photo" button sends the photo to a small Cloudflare Worker (`worker/`). The Worker removes the background with Cloudflare Images (`segment: "foreground"`) and sends back a transparent PNG. This guide starts from having no Cloudflare account at all.

Cost: £0 at club volume. The Images Free plan includes 5,000 transformations a month, and one cut-out is one transformation. Past that, new cut-outs fail until the next month and nothing is charged. Workers' free tier allows 100,000 requests a day.

## 1. Create the Cloudflare account

1. Sign up at https://dash.cloudflare.com/sign-up. Use a **club email address** if there is one (e.g. a shared comms or web address) rather than a personal one, so the account can be handed over later.
2. Verify the email, then turn on two-factor authentication: **My Profile → Authentication**.
3. Skip anything that asks you to add a domain (a "site"). The Worker runs on a free `workers.dev` address, so no domain is needed.

## 2. Pick your workers.dev address

1. In the dashboard, open **Workers & Pages** (under Compute in the left sidebar).
2. The first time, it asks you to choose a `workers.dev` subdomain, e.g. `pocklington-rufc`. The Worker's address will then be:
   `https://pocklington-cutout.<your-subdomain>.workers.dev`
3. While you're there, note your **Account ID**. It's on the right of the Workers & Pages overview page, or under **Account home → ⋯ → Copy account ID**. You'll need it in step 6.

Images needs no separate sign-up: every account starts on the Images Free plan. If the dashboard ever asks you to choose an Images plan, pick **Free**.

## 3. Deploy the Worker from your computer (first time)

From the repo folder, in a terminal:

```bash
cd worker
npm install
npx wrangler login              # opens the browser: log in and click Allow
npx wrangler deploy             # prints the Worker's address
npx wrangler secret put CLUB_PASSPHRASE
```

The last command asks you to type the club passphrase. It is stored encrypted in Cloudflare only: never put it in the repo or a GitHub secret. Until it is set, the Worker refuses every request.

## 4. Check it works (important)

Cloudflare's docs don't say outright that `segment: "foreground"` works through the Workers **Images binding**. It does: first tested 14 Dec 2026. Run this check after any change to the Worker.

1. In the repo root, create a file called `.env.local` (it is git-ignored) containing:
   ```
   VITE_CUTOUT_URL=https://pocklington-cutout.<your-subdomain>.workers.dev
   ```
2. Run `npm run dev`, open http://localhost:5173, choose **Team Sheet**, enter the passphrase, then **Take or choose a photo**.
3. If it fails, watch the Worker's logs while you try again:
   ```bash
   cd worker
   npx wrangler tail
   ```
   The error there usually says what went wrong (passphrase, origin, monthly limit).

The Worker only answers requests from `https://laycrojj.github.io` and `http://localhost:5173` (the `ALLOWED_ORIGINS` setting in `worker/wrangler.jsonc`). If the site moves to a custom domain, add it there and redeploy.

## 5. Turn on the cut-out button on the live site

On GitHub: **repo → Settings → Secrets and variables → Actions → Variables tab → New repository variable**. It must be a *variable*, not a secret: the workflow reads `vars.CUTOUT_URL`, and the address isn't secret anyway (it ends up in the site's code).

| Name | Value |
|---|---|
| `CUTOUT_URL` | `https://pocklington-cutout.<your-subdomain>.workers.dev` |

The next push to `main` rebuilds the site with the button switched on. Without this variable, the site shows only the "ready-made cut-out PNG" upload, as it does now.

## 6. Optional: let GitHub deploy the Worker on every push

Skip this and you redeploy by hand (`cd worker && npx wrangler deploy`) whenever `worker/` changes. To automate it instead:

1. Cloudflare: **My Profile → API Tokens → Create Token → "Edit Cloudflare Workers" template → Use template**. Under Account Resources choose your account, under Zone Resources choose "All zones" (there are none), then **Continue → Create Token**. Copy the token: it is shown once.
2. GitHub, same Settings page as step 5:
   - **Secrets** tab: `CLOUDFLARE_API_TOKEN` = the token, `CLOUDFLARE_ACCOUNT_ID` = the account ID from step 2.
   - **Variables** tab: `DEPLOY_WORKER` = `true`.

The `worker` job in `.github/workflows/deploy.yml` then runs `wrangler deploy` on every push to `main`. The passphrase stays as set in step 3.

## Looking after it

- **Change the passphrase:** `cd worker && npx wrangler secret put CLUB_PASSPHRASE`, or in the dashboard under **Workers & Pages → pocklington-cutout → Settings → Variables and Secrets**. Volunteers will be asked for the new one the next time they try a cut-out.
- **See how many cut-outs have been used this month:** dashboard → **Images** (Transformations).
- **"This month's free cut-outs have all been used":** the 5,000 limit was hit (Cloudflare error 9422). It resets next month, and volunteers can still upload a ready-made PNG.
- **Privacy:** photos pass through Cloudflare to be processed and aren't stored or cached by the Worker (`Cache-Control: no-store`). Mention this in the player consent wording.
