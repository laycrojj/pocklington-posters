# Rugby Posters — Project Plan

_Last updated: 10 Dec 2026. Club: **Pocklington RUFC**. Owner/maintainer: Owen (personal GitHub, may move to club org/domain later)._

## 1. Goal

A simple, client-side web tool that lets club volunteers produce consistent, on-brand social media and print assets in minutes, plus a living brand guidelines page that acts as the single reference for the club's identity.

**Core principle:** the tool *fills in templates*, it is not a freeform editor. Volunteers pick a poster type, complete a short form, and get a finished asset. Consistency comes from the constraints. (One deliberate exception: the featured player cut-out on the Team Sheet can be dragged and resized.)

**Teams in scope (display names):** 1st XV, Panthers (2nd XV), Pilgrims (3rd XV), Merovingians (Vets), Women's, Minis & Juniors (U7–U19).

## 2. Brand decisions (agreed v1, 1 Dec 2026)

Brand page design v1 approved: https://claude.ai/artifact/6Kg2Ui3gyPjmxzJkofZV54

| Item | Decision |
|---|---|
| Crest | Supplied vector SVG. Variants made: full colour, white, black (single-colour versions: blue fill removed, "1879" knocked out of the oval). Crest lettering is live Arial text: convert to outlines before final release |
| Primary colour | Pocklington Blue `#02407D` · RGB 2, 64, 125 · CMYK 98 49 0 51 (converted, confirm with printer) |
| Accent colour | Pocklington Gold `#FDCC66` · RGB 253, 204, 102 · CMYK 0 19 60 1 (converted, confirm with printer) |
| Neutral | White `#FFFFFF` |
| Readable pairings | White or gold on blue ✓, blue on gold ✓, gold on white ✗ (1.5:1) |
| Display font | **Big Shoulders** (ExtraBold / Black / Light): titles, scores, big numbers, date lines |
| Headline font | **Oswald** (SemiBold / Medium, uppercase): team line, labels, player names, subheads |
| Body font | **Inter** Regular for now (alternatives if wanted: DM Sans, Figtree, Manrope) |
| Section accents | Placeholders: Men's `#1F4FA3`, Women's `#A8285E`, Juniors & minis `#1F7A45`, Vets `#5B606B` (to confirm) |

## 3. Poster house style (approved 3 Dec 2026)

Designs: https://claude.ai/artifact/1ss9tXfAD1tAVrZohvYru3 — all four v1 posters approved at 1080×1350: **Final Score**, **Match Day**, **Team Sheet · featured player**, **Weekend Fixtures**. The two-column Team Sheet is superseded.

- **Background:** match photo, greyscale, tinted Pocklington Blue, with a gradient fading to near-black at the bottom (darker for text-heavy templates like Team Sheet and Weekend Fixtures). No hoops pattern. No club crest.
- **Riso texture (all posters):** lo-fi print layer over the artwork at the reduced "Subtle" level — film grain, lifted/faded blacks, faint warm paper tint, uneven-ink mottling, paper specks, halftone dots in the lower shadows, soft vignette. **Sponsor logos sit above the texture** so they stay clean. Texture assets are three small PNGs (grain tile, mottle, speckle) plus CSS layers.
- **Team line:** team + league (e.g. "1ST XV · [LEAGUE]") in Oswald SemiBold, uppercase, letter-spaced, gold, 39px at 1080 wide. Club-wide posters use "POCKLINGTON RUFC · ALL TEAMS".
- **Title:** Big Shoulders ExtraBold, uppercase (two stacked lines on Final Score / Match Day; one line on Team Sheet and Weekend Fixtures).
- **Home / away:** **(H)** or **(A)** in plain text after the opposition / in the headline, no badge.
- **Date · venue:** Big Shoulders Light, pale blue-white, with a gold underline bar beneath it.
- **Final Score:** team names in Big Shoulders ExtraBold, scores in Big Shoulders Black, right-aligned. Pocklington row white with a gold score; opposition row muted blue-grey `#A9B8CC`. Faint white divider between rows.
- **Match Day:** "MATCH / DAY (H|A)". Teams in the scoreline position, home side first, Pocklington always white, gold "v"; kick-off time in big gold numbers where the score sits.
- **Team Sheet:** "TEAM SHEET" on one line, then "VS OPPOSITION (H|A)" in white Big Shoulders, then date · KO · venue. **Single list down the left ~60%**: gold shirt number, player name, (C) in gold for captain, gold camera marker for the player in the photo, then **player sponsor** (small, muted; ellipsis if too long). Replacements below a small gold label, **default 4, supports 1–10** (rows tighten above 5). **Featured player cut-out** on the right, bleeding off the bottom behind the sponsor band.
- **Weekend Fixtures:** "WEEKEND FIXTURES" on one line, date range line ("Saturday 5th & Sunday 6th December") with gold underline. One row per fixture, **1–10 rows**: team name in gold Oswald (left column), opposition + (H)/(A) in white Big Shoulders ExtraBold (ellipsis if too long), day (SAT/SUN, small muted Oswald) and kick-off time in big gold Big Shoulders Black, right-aligned. Faint white dividers. Rows are roomier for up to 7 fixtures and tighten for 8–10. Minis & Juniors can be one condensed row (e.g. "U7–U19 · Various (H)").
- **Sponsors:** "Our sponsors" label; logos in one centred horizontal row at the bottom (on Team Sheet, over a dark gradient band covering the player's legs). Always above the texture. Which logos show (10 Dec), set per sponsor in `brand.js`: `teams` = the teams whose posters it appears on, one id or a list (none listed = no team posters; changed 11 Dec, previously every team); `main` = placed in the middle of the row (position only, not which posters); `showOnWeekendFixtures` = also on the club-wide Weekend Fixtures poster. A row too wide for the margins shrinks to fit.
- **Margins:** 80px sides, 96px top, 64–72px bottom (at 1080 wide).

### Other sizes (all approved)

Each poster has its own layout per size on the canvas (boards named "<Poster> · square/story"). Match those exactly; don't just scale the portrait.

**Final Score — square 1080×1080 (approved 6 Dec):**
- Padding 80px top, 80px sides, 56px bottom.
- Title on **one line** ("FINAL SCORE"), Big Shoulders 800, 176px, no wrap.
- Date line 40px (26px gap above), gold bar 240×6 (20px gap above).
- Scoreline 48px below the bar: names 100px, scores 170px.
- Sponsor logos 54px tall.
- Everything else as portrait.

**Final Score — story 1080×1920 (approved 6 Dec):**
- **Instagram safe zones:** all text and sponsors sit between y≈290 and y≈1620. Padding is 290px top, 80px sides, 300px bottom. Only the photo and texture run into the top/bottom ~250px (Instagram covers them with the profile bar and reply box).
- Stacked title "FINAL / SCORE" at 248px.
- Date line 48px (48px gap above), gold bar 260×7 (28px gap above).
- Scoreline 72px below the bar: names 112px, scores 196px.
- Sponsor logos 58px.
- Photo crop uses the same focus point (covers the taller frame automatically).

**Shared rules for square and story (all posters):**
- **Square:** title always on one line; padding 80/80/56 (Team Sheet and Weekend Fixtures: 64 top, 48 bottom); eyebrow team line stays 39px; sponsor logos 44–54px.
- **Story:** content between y≈290 and y≈1620 (padding 290 top, 300 bottom); scaled-up type; sponsor logos 56–58px.
- Same photo treatment, riso texture and sponsors-above-texture as portrait.

**Match Day — square (approved 10 Dec):**
- Title "MATCH DAY (H|A)" on one line, 150px, with a 0.22em gap between "MATCH" and "DAY".
- Date 40px (26px gap above); gold bar 240×6 (20px gap above).
- Teams block 48px below the bar: names 100px, gold "v" 68px, kick-off 170px.
- Sponsor logos 54px.

**Match Day — story (approved 10 Dec):**
- Stacked title "MATCH / DAY (H|A)" at 248px.
- Date 48px (48px gap above); gold bar 260×7 (28px gap above).
- Teams block 72px below the bar: names 112px, "v" 78px, kick-off 196px with a 24px "KICK-OFF" label.

**Team Sheet — square (approved 10 Dec):**
- Padding 64 top / 80 sides.
- Title 104px on one line; opposition line 56px; date line 30px; gold bar 240×6.
- List 600px wide. Rows: number 22px, name 18px, (C) 14px, sponsor 13px.
- Row height steps down with replacements: 27px for up to 4, 24px for 5–6, 21px for 7–10. All 10 fit.
- Player cut-out area 380×760 on the right.
- Sponsor band: 190px dark gradient, logos 44px, 40px bottom padding.
- Note: small type on phones with 19+ players. Portrait or story is better for big squads; the tool can hint this.

**Team Sheet — story (approved 10 Dec):**
- Title 150px on one line; opposition line 84px; date line 40px; gold bar 260×7.
- List 640px wide. Rows: number 30px, name 25px, (C) 20px, sponsor 17px.
- Row height: 37px for up to 4 replacements, 33px for 5–6, 29px for 7–10.
- "Replacements" label 21px.
- Player cut-out area 460×1360.
- Sponsor band: 460px gradient, logos 56px, sitting above the 300px bottom safe zone.

**Weekend Fixtures — square (approved 10 Dec):**
- Padding 64/80/48.
- Title 104px; date line 34px; gold bar 240×6.
- Team column 180px at 20px; day 17px; kick-off column min 112px.
- Rows 82px with opposition/KO at 46px for up to 7 fixtures; 60px with 38px for 8–10.
- Sponsor logos 46px.

**Weekend Fixtures — story (approved 10 Dec):**
- Title 120px; date line 44px; gold bar 260×7.
- Team column 210px at 26px; day 22px; kick-off column min 140px.
- Rows 112px with 58px type for up to 7 fixtures; 86px with 50px for 8–10.
- Sponsor logos 58px.

## 4. Featured player cut-out (v1, Team Sheet) — Cloudflare route (decided 3 Dec)

**Volunteer flow:** pick or take a photo → background removed automatically → cut-out auto-placed on the poster → drag to move, size slider (+ pinch on phones), flip, reset → choose "Photo is of…" from the squad list (adds the camera marker next to that player). No manual "box the player" step. Option to upload your own ready-made cut-out PNG instead.

**How it works:**
```
Poster tool (GitHub Pages) ──photo (JPEG, ≤1600px)──▶ Cloudflare Worker /cutout
                           ◀──────── cut-out PNG ──── └─ Images binding: transform({ segment: "foreground" })
```
- **Worker:** ~20 lines, lives in the same repo, deployed by the same GitHub Action (wrangler). Uses the Images binding, which works on raw bytes (no need to host the photo anywhere).
- **Protection:** only accepts requests from the poster tool's origin, plus a header carrying the club passphrase; rejects large files. Prevents strangers burning the free allowance.
- **Client-side clean-up after the cut-out** (our own implementations of the techniques in the reference tool's `cutout.js`; not copying its code):
  - Haze removal — drop low-confidence soft pixels far from the solid subject
  - Keep largest subject — drop smaller secondary people (replaces the manual box step)
  - Edge decontamination — recolour soft edge pixels from the player's own colours (no green/white halo on the dark poster)
  - Edge fading — fade where the photo's left/right/top edge cuts the player; bottom edge is hidden by the sponsor band
  - Subject measurement — bounding box + head position for automatic first placement; reject "no person found"
  - Tone matching — brightness histogram to sit the player into the poster (and optional blue grade)
  - Retry/abort handling on the request; friendly messages for "monthly limit reached" / network errors
- **Reuse:** cut-outs saved in the volunteer's browser (IndexedDB) so the same player is one tap next time. Not stored in the repo.
- **Swappable:** the removal step sits behind one function, so it could switch to in-browser removal (@imgly/background-removal, ~40 MB model, AGPL) later without touching the rest.

**Cost:** Cloudflare Images Free plan — 5,000 unique transformations/month free; one cut-out = one transformation. Over the limit on Free, new ones fail (error 9422) until next month; no charges. Paid plan if ever needed: $0.50 per 1,000 beyond 5,000. Workers free tier: 100k requests/day. Expected club use: ~50–200 cut-outs/month → **£0**.

**Caveats:** background removal is in open beta at Cloudflare; photos leave the device briefly for processing (Images binding responses aren't cached) — mention in player consent wording. One extra account (Cloudflare) to maintain.

## 5. Scope

### v1
**Poster tool**
- Templates: **Match Day**, **Result (Final Score)**, **Team Sheet**, **Weekend Fixtures**
- Output sizes (all generated from one form):
  - 1080×1350 (feed portrait)
  - 1080×1080 (feed square)
  - 1080×1920 (stories)
  - A4 / A3 print (PDF)
  - _Landscape (1200×675) dropped 3 Dec — never used_
- Export: high-quality JPEG for social (grain texture bloats PNGs), PDF for print; Web Share API on mobile
- Drafts saved locally (localStorage)
- Per-team settings: section accent colour, default kick-off time, default day, home venue
- Fixtures entered manually (pre-filled with team defaults), including Home/Away; no automated fixture import
- Weekend Fixtures form: date range + up to 10 rows (team picked from list or "Minis & Juniors" block, opposition, H/A, day, KO); rows can be reordered; one-tap "pull in" of fixtures already entered on Match Day drafts that weekend
- Background photo library
- Senior rosters (Men's, Women's, Vets) stored as plain files in the repo (no encryption — names and sponsors are already public on the club website), each player with their **player sponsor**; team sheets built by picking players (sponsor fills in automatically), captain toggle, free-text fallback for guests
- Team sheet form: starting XV (1–15) plus **1–10 replacements** (default 4)
- **Featured player cut-out** via Cloudflare (section 4)

**Brand page (public)**
- Logo downloads (SVG + PNG): full colour, full colour on dark, white, black
- Logo usage: clear space, minimum size, don'ts
- Colours: swatches with click-to-copy HEX / RGB / CMYK, readable pairings flagged, section accents
- Fonts: specimens (display / headline / subhead / body), Google Fonts links
- "Download everything" asset pack (zip built at deploy time)
- **AI prompt pack**: brand context block, AI reference pack, task prompts with fill-in slots and copy buttons, "check before posting" checklist

### v2
- Social / event poster template
- Weekend Results round-up (same layout as Weekend Fixtures with scores)
- Club library of senior player cut-outs (shared) instead of per-device only
- More templates: player of the match, milestones/caps, sponsor features
- Riso misregistration effect on gold elements (optional)
- Prompt pack refined per tool based on what volunteers actually use

### Out of scope (for now)
- Landscape / X-link size (1200×675)
- Automated fixture import (Pitchero / RFU)
- Direct posting to social platforms
- Freeform layout editing (beyond the featured player)

## 6. Technology

| Area | Choice | Why |
|---|---|---|
| Framework | **Vue 3 + Vite** | Enough state (rosters, teams, drafts) to outgrow raw JS; one component per template |
| Templates | **SVG** components with placeholders | Scales cleanly to every size and print resolution |
| Export | SVG → canvas → JPEG/PNG; pdf-lib / jsPDF for print | All in-browser |
| Sharing | Web Share API (fallback: download) | One-tap to social apps on mobile |
| Background removal | **Cloudflare Worker + Images binding** (`segment: "foreground"`) | Fast on any phone, no big download, free at club volume |
| Cut-out storage | IndexedDB in the volunteer's browser | Reuse without storing photos in the repo |
| Brand config | Single JSON/TS config file | Read by both poster tool and brand page, so they never drift |

Hosting: static site on GitHub Pages + one Cloudflare Worker. No database. Running cost £0.

## 7. Deployment

- **GitHub Pages**, repo on Owen's personal GitHub (public on the free plan; fine, as everything in it is already public club information)
- One GitHub Action: build with Vite → deploy to Pages; deploy the Worker with wrangler (Cloudflare API token stored as a GitHub secret)
- Custom subdomain later (CNAME); Worker can sit on a `workers.dev` address or a route on the same domain
- GitHub Pages limits are not a concern: 1 GB published site, 100 GB/month soft bandwidth

## 8. Access

- **No login and no roster encryption** (decided 5 Dec): the tool and its data are public, which is fine because rosters and sponsors are already published on the club website. The site is marked `noindex` so it doesn't show up in search results.
- **Club passphrase for the cut-out only:** the first time a volunteer uses the featured-player cut-out, they enter the club passphrase once (remembered in that browser). It's sent to the Cloudflare Worker, which rejects requests without it, so strangers can't use up the free allowance.
  - Changing the passphrase = update the Worker secret in Cloudflare; volunteers re-enter it once
- Brand page is **public**, so it can be sent to sponsors, printers and press
- Revisit stronger access (e.g. Cloudflare Access with email codes) if needed later

## 9. Assets

- Club crest: done (see Brand decisions)
- Fonts: all Google Fonts, so licensed for web embedding
- Riso texture PNGs: done (grain, mottle, speckle)
- Background photography: curated set of club match photos, compressed, without baked-in text
- Sponsor logos (club/match sponsors): proper artwork from each sponsor, with metadata (tier, which templates they appear on)
- Opposition crests: not stored; text-only opposition names

## 10. Data

| Data | Source | Storage |
|---|---|---|
| Fixtures / results (incl. Home/Away, venue, day, KO) | Manual entry in form | Local drafts only |
| Senior rosters: name, position(s), optional squad no., **player sponsor**, optional **short sponsor name** | CSV maintained by Owen | Plain CSV/JSON in repo |
| Featured player photo / cut-out | Volunteer's device → Cloudflare (processing only) | Cut-out kept in that browser only |
| Team list + defaults (name, display order, KO time, day, home venue, accent) | Config | Repo (plain) |
| Brand (logo, colours, fonts, prompts) | Config | Repo (plain, public) |

Roster CSV columns (v1): `team, first_name, last_name, positions, squad_number, player_sponsor, player_sponsor_short`. Sponsor fields optional; the short name is used when the full one won't fit.

**Safeguarding / privacy**
- Juniors & minis: team-level posters only (incl. condensed Weekend Fixtures row). No names, no photos, no cut-outs.
- Senior player photos only with the player's consent; consent wording mentions processing by Cloudflare.
- Follow RFU safeguarding and photography guidance.
- Only information the club already publishes goes in the repo (names, sponsors). Nothing else personal (no contact details, dates of birth, junior names).

## 11. Roster update workflow (v1)

1. Owen edits the roster CSV locally (including player sponsors)
2. Commits (or edits the file directly on GitHub); the GitHub Action redeploys

## 12. Workflow

- **Designs happen in claude.ai** on the poster canvas (https://claude.ai/artifact/1ss9tXfAD1tAVrZohvYru3) and the brand page canvas. Agree each design there first.
- **Building happens in Claude Code** in the repo (`pocklington-posters`), working from this plan (`docs/project-plan.md`) and `CLAUDE.md`.
- When a design is approved, its rules are written into §3 of this plan. That way Claude Code has exact measurements, not just the picture.
- Keep `docs/project-plan.md` in the repo as the up-to-date copy.

## 13. Build order

1. ✅ Brand page design (v1 approved)
2. ✅ Poster designs at 1080×1350: Final Score, Match Day, Team Sheet (featured player), Weekend Fixtures, riso texture · ✅ square + story for all four posters (Final Score 6 Dec; Match Day, Team Sheet, Weekend Fixtures 10 Dec). **All v1 poster designs complete.**
3. ✅ Repo scaffold (5 Dec): Vue + Vite, GitHub Pages deploy workflow, brand + team config, SVG poster engine (photo treatment, riso texture, sponsor row), JPEG export with embedded fonts/images, share on mobile, drafts. **Final Score working at 1080×1350.** Default repo name `pocklington-posters`; awaiting first push + Pages enabled.
4. Brand config + brand page built in Vue from the approved design
5. Poster engine: SVG template → multi-size JPEG / PDF export, texture layer, share, drafts
6. ✅ Final Score template: portrait, square and story (6 Dec)
7. ✅ Match Day template: portrait, square and story (10 Dec)
8. ✅ Weekend Fixtures template: portrait, square and story (10 Dec)
9. ✅ Senior rosters: CSV loader and pick-lists (10 Dec). `src/data/rosters.csv` still needs the real names and sponsors
10. ✅ Team Sheet template (list, captain, sponsors, 1–10 replacements), portrait, square and story, with an uploaded cut-out PNG (10 Dec). Cloudflare background removal, drag/resize and the camera marker come next
11. Cloudflare Worker + featured player cut-out (clean-up pipeline, drag/resize, photo marker, browser reuse)
12. Brand pack + AI reference pack generated at build time
13. Test with a couple of volunteers; launch

## 14. Open items

- [x] Crest as vector SVG + variants
- [x] Fonts chosen (Big Shoulders, Oswald, Inter)
- [x] All four v1 poster designs approved (Final Score, Match Day, Team Sheet, Weekend Fixtures); riso texture approved (Subtle, reduced)
- [x] Background removal: Cloudflare route
- [x] Output sizes: portrait, square, story, print (landscape dropped)
- [x] Final Score square + story designs approved
- [x] Square + story designs for Match Day, Team Sheet, Weekend Fixtures (10 Dec)
- [x] Team display names and order: 1st XV, Panthers, Pilgrims, Merovingians, Women's (Saturday by default), Minis & Juniors
- [ ] Create Cloudflare account; API token as GitHub secret
- [ ] Player photo consent wording (incl. Cloudflare processing)
- [ ] Convert crest lettering to outlines (Owen, in Affinity)
- [ ] Confirm CMYK values with printer
- [ ] Confirm section accent colours
- [ ] Final prompt wording (Owen)
- [ ] Initial senior rosters (CSV, with player sponsors + short names where long)
- [ ] Background photo selection
- [ ] Sponsor logo files + tiers
- [ ] Club passphrase (cut-out only)
- [ ] GitHub repo name
- [ ] Subdomain (later)
