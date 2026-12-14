// Team Sheet (featured player) poster. Approved designs on the poster canvas:
// "Team Sheet · featured player" (1080×1350), "Team Sheet · square" (1080×1080), "· story" (1080×1920).
import { colours, fonts } from '../../config/brand.js';
import {
  esc, textWidth, lineBox, ellipsize, fitSize, defs, background, risoTexture, teamLine, goldBar, sponsorRow, svgOpen,
} from '../layers.js';

export const STARTERS = 15;
export const MAX_REPLACEMENTS = 10;

// Each layout is the board's CSS (padding, gaps, sizes); baselines come from lineBox.
// rowH(n) = row height for n replacements: rows tighten as the bench grows so it all fits.
// player = the cut-out area, anchored bottom-right. band = dark gradient behind the sponsors.
const layouts = {
  portrait: {
    padTop: 96,
    title: { size: 120, gap: 14 },
    opp: { size: 72, gap: 12 },
    date: { size: 36, gap: 14 },
    bar: { gap: 14, w: 240, h: 6 },
    list: { gap: 24, w: 640 },
    type: { num: 26, name: 21, cap: 17, sponsor: 15 },
    reps: { size: 18, gap: 14 },
    rowH: (n) => (n > 5 ? 25 : 31),
    player: { w: 440, h: 1000 },
    band: 240,
    sponsors: { bottom: 56, logoH: 50, labelGap: 14 },
  },
  square: {
    padTop: 64,
    title: { size: 104, gap: 8 },
    opp: { size: 56, gap: 8 },
    date: { size: 30, gap: 10 },
    bar: { gap: 12, w: 240, h: 6 },
    list: { gap: 18, w: 600 },
    type: { num: 22, name: 18, cap: 14, sponsor: 13 },
    reps: { size: 15, gap: 10 },
    rowH: (n) => (n > 6 ? 21 : n > 4 ? 24 : 27),
    player: { w: 380, h: 760 },
    band: 190,
    sponsors: { bottom: 40, logoH: 44, labelGap: 10 },
  },
  // Instagram covers the top ~250px and bottom ~300px: text and sponsors stay in y 290–1620.
  story: {
    padTop: 290,
    title: { size: 150, gap: 16 },
    opp: { size: 84, gap: 14 },
    date: { size: 40, gap: 16 },
    bar: { gap: 16, w: 260, h: 7 },
    list: { gap: 28, w: 640 },
    type: { num: 30, name: 25, cap: 20, sponsor: 17 },
    reps: { size: 21, gap: 18 },
    rowH: (n) => (n > 6 ? 29 : n > 4 ? 33 : 37),
    player: { w: 460, h: 1360 },
    band: 460,
    sponsors: { bottom: 300, logoH: 56, labelGap: 16 },
  },
};

export const emptyPlayer = () => ({ name: '', sponsor: '', sponsorShort: '' });

// ----- Featured player placement -----
// placement.x / .y move the player's bottom-centre away from its default spot (bottom-centre of the
// cut-out area), as fractions of that area's width / height, so a position carries across sizes.
// placement.scale = size relative to the default fit (the size slider).
export const defaultPlacement = () => ({ x: 0, y: 0, scale: 1 });
export const SCALE_MIN = 0.5;
export const SCALE_MAX = 1.6;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

function placementGeometry(cutout, size) {
  const lay = layouts[size.id] || layouts.portrait;
  const { w: aw, h: ah } = lay.player;
  return { lay, aw, ah, fit: Math.min(aw / cutout.w, ah / cutout.h) };
}

// Keep the player sensible: its centre stays on the poster, and its cut-off bottom edge stays
// hidden (no higher than halfway up the sponsor band, no more than 40% of it below the poster).
function clampPlacement(p, cutout, size) {
  const { lay, aw, ah, fit } = placementGeometry(cutout, size);
  const scale = clamp(Number(p && p.scale) || 1, SCALE_MIN, SCALE_MAX);
  const ih = cutout.h * fit * scale;
  const homeX = size.w - aw / 2;
  return {
    x: clamp(Number(p && p.x) || 0, -homeX / aw, (size.w - homeX) / aw),
    y: clamp(Number(p && p.y) || 0, -(lay.band * 0.5) / ah, (ih * 0.4) / ah),
    scale,
  };
}

// Where the cut-out is drawn, in poster pixels (null = no cut-out). The tool uses this to hit-test drags.
export function playerRect(data, size) {
  const c = data.cutout;
  if (!c || !c.src) return null;
  const { aw, ah, fit } = placementGeometry(c, size);
  const p = clampPlacement(data.placement, c, size);
  const w = c.w * fit * p.scale;
  const h = c.h * fit * p.scale;
  const cx = size.w - aw / 2 + p.x * aw;
  const bottom = size.h + p.y * ah;
  return { x: cx - w / 2, y: bottom - h, w, h };
}

// A drag of (dx, dy) poster pixels from placement `from` → the new placement.
export function movePlacement(from, dx, dy, cutout, size) {
  const { aw, ah } = placementGeometry(cutout, size);
  const start = clampPlacement(from, cutout, size);
  return clampPlacement({ ...start, x: start.x + dx / aw, y: start.y + dy / ah }, cutout, size);
}

export const teamSheet = {
  id: 'team-sheet',
  name: 'Team Sheet',
  sizes: Object.keys(layouts),
  defaults: {
    teamId: '1st-xv',
    league: '', // filled from the team in teams.js
    date: 'Saturday 28th November',
    kickOff: '2.15pm',
    venue: 'Percy Road',
    opposition: 'Dinnington',
    homeAway: 'H',
    players: Array.from({ length: STARTERS + MAX_REPLACEMENTS }, emptyPlayer),
    replacements: 4,
    captain: null, // index into players
    cutout: null, // { src, w, h }: transparent PNG of the featured player
    placement: defaultPlacement(), // where the player sits: see playerRect
    photoId: 'match-action-01',
  },
  render,
  playerRect,
  movePlacement,
};

function render(data, size, { team, photo }) {
  const { w, h } = size;
  const lay = layouts[size.id] || layouts.portrait;
  const L = 80;
  const R = w - 80;
  const t = lay.type;
  const nReps = Math.max(1, Math.min(MAX_REPLACEMENTS, Number(data.replacements) || 4));
  const rowH = lay.rowH(nReps);
  const players = data.players || [];

  // ----- Header -----
  let y = lay.padTop;
  const teamBox = lineBox('headline', 39);
  const teamBase = y + teamBox.base;
  y += teamBox.h + lay.title.gap;
  const title = lineBox('display', lay.title.size, 0.95);
  const titleBase = y + title.base;
  y += title.h + lay.opp.gap;
  const oppBox = lineBox('display', lay.opp.size, 0.95);
  const oppBase = y + oppBox.base;
  y += oppBox.h + lay.date.gap;
  const dateBox = lineBox('display', lay.date.size);
  const dateBase = y + dateBox.base;
  y += dateBox.h + lay.bar.gap;
  const barY = y;
  y += lay.bar.h + lay.list.gap;

  const oppText = `VS ${String(data.opposition ?? '').toUpperCase()} ${data.homeAway === 'A' ? '(A)' : '(H)'}`;
  const oppSize = fitSize(oppText, R - L, { family: fonts.display, weight: 800, size: lay.opp.size }, lay.opp.size * 0.6);
  const dateText = ellipsize([data.date, data.kickOff, data.venue].filter(Boolean).join(' · '), R - L, {
    family: fonts.display, weight: 300, size: lay.date.size,
  });

  // ----- Player rows: number | NAME (C) | SPONSOR -----
  // Every item sits on one shared baseline, with the tallest ascent flush to the row's top.
  const rowBase = Math.max(
    lineBox('display', t.num).base,
    lineBox('headline', t.name).base,
    lineBox('headline', t.cap).base,
    lineBox('headline', t.sponsor).base,
  );
  const nameOpts = { family: fonts.headline, weight: 500, size: t.name };
  const capOpts = { family: fonts.headline, weight: 600, size: t.cap };
  const sponsorOpts = { family: fonts.headline, weight: 400, size: t.sponsor, letterSpacing: 0.04 };
  const listR = L + lay.list.w;

  const rowSvg = (index, top, isStarter) => {
    const p = players[index] || {};
    const base = (top + rowBase).toFixed(1);
    let x = L + 38 + 12;
    let out = `<text x="${L + 38}" y="${base}" text-anchor="end" font-family="${esc(fonts.display)}" font-weight="900" font-size="${t.num}" fill="${colours.gold.hex}">${index + 1}</text>`;
    const name = ellipsize(String(p.name ?? '').toUpperCase(), 300, nameOpts);
    if (name) {
      out += `<text x="${x}" y="${base}" font-family="${esc(fonts.headline)}" font-weight="500" font-size="${t.name}" fill="${isStarter ? '#FFFFFF' : colours.paleText}">${esc(name)}</text>`;
      x += textWidth(name, nameOpts) + 12;
    }
    if (isStarter && data.captain === index) {
      out += `<text x="${x.toFixed(1)}" y="${base}" font-family="${esc(fonts.headline)}" font-weight="600" font-size="${t.cap}" fill="${colours.gold.hex}">(C)</text>`;
      x += textWidth('(C)', capOpts) + 12;
    }
    // Full sponsor name if it fits, else the short one, else cut with "…".
    const room = listR - x;
    const full = String(p.sponsor ?? '').toUpperCase();
    const short = String(p.sponsorShort ?? '').toUpperCase();
    const fitsFull = textWidth(full, sponsorOpts) <= room;
    const sponsor = fitsFull || !short ? ellipsize(full, room, sponsorOpts) : ellipsize(short, room, sponsorOpts);
    if (sponsor) {
      out += `<text x="${x.toFixed(1)}" y="${base}" font-family="${esc(fonts.headline)}" font-weight="400" font-size="${t.sponsor}" letter-spacing="${(0.04 * t.sponsor).toFixed(2)}" fill="${colours.muted}">${esc(sponsor)}</text>`;
    }
    out += `<rect x="${L}" y="${top + rowH}" width="${lay.list.w}" height="1" fill="#FFFFFF" fill-opacity="0.1"/>`;
    return out;
  };

  let rows = '';
  for (let i = 0; i < STARTERS; i++) {
    rows += rowSvg(i, y, true);
    y += rowH + 1; // +1: the divider under each row
  }
  y += lay.reps.gap;
  const repsBox = lineBox('headline', lay.reps.size);
  rows += `<text x="${L}" y="${(y + repsBox.base).toFixed(1)}" font-family="${esc(fonts.headline)}" font-weight="600" font-size="${lay.reps.size}" letter-spacing="${(0.18 * lay.reps.size).toFixed(2)}" fill="${colours.gold.hex}">REPLACEMENTS</text>`;
  y += repsBox.h + 4;
  for (let i = 0; i < nReps; i++) {
    rows += rowSvg(STARTERS + i, y, false);
    y += rowH + 1;
  }

  // ----- Featured player: bottom-centre of its area by default, bleeding off the bottom; can be
  // moved and resized (placement). Drawn under the sponsor band and the riso texture. -----
  const pr = playerRect(data, size);
  const cutout = pr
    ? `<image href="${esc(data.cutout.src)}" x="${pr.x.toFixed(1)}" y="${pr.y.toFixed(1)}" width="${pr.w.toFixed(1)}" height="${pr.h.toFixed(1)}" preserveAspectRatio="none"/>`
    : '';

  const label = `Team sheet: ${team.name} v ${data.opposition}`;
  return `${svgOpen(size, label)}
  ${defs(size)}
  ${background(size, photo, { shade: 'sheet' })}
  ${cutout}

  ${teamLine(L, +teamBase.toFixed(1), [team.name, data.league])}

  <text x="${L}" y="${titleBase.toFixed(1)}" font-family="${esc(fonts.display)}" font-weight="800" font-size="${lay.title.size}" fill="#FFFFFF">TEAM SHEET</text>
  <text x="${L}" y="${oppBase.toFixed(1)}" font-family="${esc(fonts.display)}" font-weight="800" font-size="${oppSize}" fill="#FFFFFF">${esc(oppText)}</text>
  <text x="${L}" y="${dateBase.toFixed(1)}" font-family="${esc(fonts.display)}" font-weight="300" font-size="${lay.date.size}" fill="${colours.paleText}">${esc(dateText)}</text>
  ${goldBar(L, barY.toFixed(1), lay.bar.w, lay.bar.h)}

  ${rows}

  <rect x="0" y="${h - lay.band}" width="${w}" height="${lay.band}" fill="url(#sponsor-band)"/>
  ${risoTexture(size)}
  ${sponsorRow(size, h - lay.sponsors.bottom, { logoH: lay.sponsors.logoH, labelGap: lay.sponsors.labelGap, team })}
</svg>`;
}

// Square gets small type with a full bench; the form suggests portrait or story instead.
export const crowdedOnSquare = (data) => STARTERS + (Number(data.replacements) || 0) >= 19;
