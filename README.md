# Pocklington RUFC · Posters

A browser-based tool for making on-brand match posters for Pocklington RUFC, plus a living brand guidelines page. Everything runs in the browser and is hosted free on GitHub Pages.

## What works so far

- **Final Score** poster at 1080×1350, built from the approved design:
  - blue-tinted match photo with the riso texture
  - sponsor logos drawn above the texture
- A form with live preview. Drafts are saved in the browser.
- You can pick a library photo or upload your own. Uploaded photos never leave the device.
- **Download JPEG**, plus **Share** on phones (sends straight to Instagram, WhatsApp, etc.).
- A first cut of the brand page (crest downloads, colours with copy buttons) at `#/brand`.

Coming next, per the project plan: Match Day, Weekend Fixtures and Team Sheet templates; square and story sizes; senior rosters; the Cloudflare cut-out Worker; and the full brand page.

## Run it on your computer

You need Node 20 or newer.

```bash
npm install
npm run dev
```

Then open the address it prints, usually http://localhost:5173.

## Publish on GitHub Pages (first time)

1. Create an empty repository on GitHub, e.g. `pocklington-posters`. Don't add a README.
2. Push this folder to it:
   ```bash
   git remote add origin https://github.com/<you>/pocklington-posters.git
   git push -u origin main
   ```
3. On GitHub, go to **Settings → Pages**. Under **Build and deployment → Source**, choose **GitHub Actions**.
4. The **Build and deploy** workflow runs on every push to `main`. The site appears at `https://<you>.github.io/pocklington-posters/`.

After your first local `npm install`, commit the generated `package-lock.json`. Then change `npm install` to `npm ci` in `.github/workflows/deploy.yml` so builds are repeatable.

**Custom subdomain later:**
- Add it under Settings → Pages.
- Change `BASE_PATH` in the workflow to `/`.

## How it's put together

```
src/
  config/brand.js        colours, fonts, crest, sponsors, photo library (single source of truth)
  config/teams.js        teams in display order + form defaults
  posters/layers.js      shared SVG pieces: photo treatment, riso texture, team line, sponsor row
  posters/templates/     one file per poster type; each returns an SVG string
  posters/sizes.js       output sizes
  lib/export.js          inlines images + fonts, draws to canvas, JPEG download / share
  lib/drafts.js          saves the form in localStorage
  views/                 PosterTool.vue, BrandPage.vue
public/assets/           crest SVGs, texture PNGs, sponsor logos, background photos
```

**Templates are plain SVG.** The same markup is used for the preview and the export, so what you see is what you get.

**Fonts are bundled** from `@fontsource` (Big Shoulders Display, Oswald, Inter), not loaded from Google. That lets exports embed them.

## Adding things

**A sponsor:**
1. Drop the logo in `public/assets/sponsors/`. A PNG with a transparent background, or an SVG, works best.
2. Add an entry to `sponsors` in `src/config/brand.js`, with the file's pixel width and height.

**A background photo:**
1. Add a compressed JPEG to `public/assets/photos/`. Around 1600px wide is plenty.
2. Add an entry to `photos` in `src/config/brand.js`.
3. Set `focusX` / `focusY` (0–1) to the spot that should stay in frame when the photo is cropped.

## Safeguarding

- Minis and juniors: team-level posters only. No names or photos.
- Senior player photos only with the player's agreement.
- This repo is public. Only put in it what the club already publishes (player names, sponsors). No contact details, dates of birth or junior names.
