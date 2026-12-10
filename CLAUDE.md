# Pocklington RUFC Posters: context for Claude

A browser-only tool that lets club volunteers make on-brand match posters, plus a public brand guidelines page. It's maintained by Owen. The full plan and every decision so far are in `docs/project-plan.md`. Read it before making changes.

## Stack and commands
- Vue 3 + Vite. No backend; hosted on GitHub Pages and deployed by `.github/workflows/deploy.yml` on every push to `main`.
- `npm install`, `npm run dev`, `npm run build`
- The Vite `base` comes from the `BASE_PATH` env var: `/<repo>/` on Pages, `/` locally.
- Planned: one Cloudflare Worker (`worker/`, not built yet) for featured-player background removal (Images binding, `segment: "foreground"`). It's protected by the club passphrase.

## How posters work
- Each template in `src/posters/templates/` is a plain function returning an **SVG string**. The same SVG drives the preview (`v-html`) and the export.
- Shared pieces live in `src/posters/layers.js`:
  - `defs`
  - `background` (greyscale photo, blue multiply tint, shade gradient)
  - `risoTexture`
  - `teamLine`
  - `goldBar`
  - `sponsorRow`
- **Draw order:** background → content → riso texture → sponsor logos. Sponsors always go above the texture.
- `src/lib/export.js` inlines every `href` image and the @fontsource `@font-face` rules (as data URLs), draws the SVG onto a canvas, and outputs a JPEG (quality 0.92). Phones get the Web Share API.
- Text fitting uses `textWidth`/`fitSize`, which measure with canvas and the real loaded fonts. The tool re-renders after `document.fonts.ready`.
- Config is the single source of truth:
  - `src/config/brand.js`: colours, fonts, crest, texture, sponsors, photo library
  - `src/config/teams.js`
- Fonts come from @fontsource, imported **without** the `.css` extension in `main.js`. The big-shoulders-display package's exports map adds `.css` itself.

## Approved designs (match these)
- **Poster canvas:** https://claude.ai/artifact/1ss9tXfAD1tAVrZohvYru3. Approved boards:
  - Final Score
  - Match Day
  - Team Sheet · featured player
  - Weekend Fixtures

  All are 1080×1350, with the riso texture at the reduced "Subtle" level.
- **Brand page design:** https://claude.ai/artifact/6Kg2Ui3gyPjmxzJkofZV54
- House style rules are in `docs/project-plan.md` §3. Key points:
  - Pocklington Blue `#02407D`, Gold `#FDCC66`, muted `#A9B8CC`, pale text `#DCE4F0`
  - Big Shoulders for titles and numbers, Oswald for labels and names, Inter for body text
  - Gold team line at the top, then the title, then the date with a gold underline bar
  - (H)/(A) in plain text, no badges
  - No crest on posters
  - 80px side margins at 1080 wide

## Status (10 Dec 2026)
- Done: scaffold, config, poster engine, Final Score in all three sizes (portrait, square, story), JPEG export, drafts, brand page stub.
- Next, in order:
  1. Match Day
  2. Weekend Fixtures
  3. Senior rosters (plain CSV, not encrypted: names and sponsors are public on the club site)
  4. Team Sheet
  5. Cloudflare cut-out Worker and the drag/resize player
  6. Square and story layouts for Match Day, Team Sheet and Weekend Fixtures: all designs approved on the canvas; measurements in `docs/project-plan.md` §3 "Other sizes". Landscape was dropped.
  7. The full brand page and AI prompt pack

## Rules
- The repo is public. Commit only information the club already publishes (player names, sponsors). Never contact details, dates of birth or junior names.
- Minis and juniors get team-level posters only: no names, no photos.
- Keep templates as pure SVG-string functions, with no DOM access beyond `textWidth`, so they stay testable.
- Commit messages: plain English, explaining what changed and why.
