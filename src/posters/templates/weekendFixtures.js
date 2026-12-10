// Weekend Fixtures (club-wide) poster. Approved designs on the poster canvas:
// "Weekend Fixtures" (1080×1350), "· square" (1080×1080), "· story" (1080×1920).
import { colours, fonts, club } from '../../config/brand.js';
import { teamById } from '../../config/teams.js';
import {
  esc, textWidth, lineBox, ellipsize, defs, background, risoTexture, teamLine, goldBar, sponsorRow, svgOpen,
} from '../layers.js';

// Each layout is the board's CSS: padding, margins between blocks, type sizes. Baselines are
// worked out from these with the real font metrics (lineBox), so the numbers here read like the board.
// Rows are roomier for up to 7 fixtures and tighten for 8–10.
const layouts = {
  portrait: {
    pad: { top: 96, bottom: 72 },
    title: { size: 116, gap: 14 },
    date: { size: 40, gap: 16 },
    bar: { gap: 16, w: 240, h: 6 },
    list: { gap: 28 },
    team: { w: 200, size: 24 },
    day: 20,
    koMin: 128,
    roomy: { rowH: 92, size: 52 },
    tight: { rowH: 70, size: 44 },
    sponsors: { logoH: 54, labelGap: 16 },
  },
  square: {
    pad: { top: 64, bottom: 48 },
    title: { size: 104, gap: 10 },
    date: { size: 34, gap: 12 },
    bar: { gap: 12, w: 240, h: 6 },
    list: { gap: 16 },
    team: { w: 180, size: 20 },
    day: 17,
    koMin: 112,
    roomy: { rowH: 82, size: 46 },
    tight: { rowH: 60, size: 38 },
    sponsors: { logoH: 46, labelGap: 12 },
  },
  // Instagram covers the top ~250px and bottom ~300px, so all text and sponsors sit in y 290–1620.
  story: {
    pad: { top: 290, bottom: 300 },
    title: { size: 120, gap: 16 },
    date: { size: 44, gap: 20 },
    bar: { gap: 20, w: 260, h: 7 },
    list: { gap: 36 },
    team: { w: 210, size: 26 },
    day: 22,
    koMin: 140,
    roomy: { rowH: 112, size: 58 },
    tight: { rowH: 86, size: 50 },
    sponsors: { logoH: 58, labelGap: 16 },
  },
};

export const MAX_FIXTURES = 10;

// A fixture pre-filled from the team's defaults. Minis & Juniors is one condensed row.
export function newFixture(teamId) {
  const t = teamById(teamId);
  return {
    teamId: t.id,
    opposition: t.teamLevelOnly ? `${t.league} · Various` : '',
    homeAway: 'H',
    day: t.defaultDay,
    kickOff: t.defaultKO,
  };
}

export const weekendFixtures = {
  id: 'weekend-fixtures',
  name: 'Weekend Fixtures',
  sizes: Object.keys(layouts),
  defaults: {
    dateRange: 'Saturday 5th & Sunday 6th December',
    fixtures: [
      { ...newFixture('1st-xv'), opposition: 'Dinnington' },
      { ...newFixture('2nd-xv'), opposition: '[Opposition]', homeAway: 'A' },
      { ...newFixture('3rd-xv'), opposition: '[Opposition]' },
      { ...newFixture('womens'), opposition: '[Opposition]', homeAway: 'A' },
      newFixture('minis-juniors'),
    ],
    photoId: 'match-action-01',
  },
  render,
};

// Greedy word-wrap into at most two lines (CSS white-space: pre-line in a fixed-width column).
// A single word that's still too wide shrinks the whole cell instead.
function wrapTeam(text, width, base) {
  let size = base;
  for (;;) {
    const opts = { family: fonts.headline, weight: 600, size, letterSpacing: 0.1 };
    // CSS letter-spacing trails the last letter too, so it counts against the column width.
    const fits = (s) => textWidth(s, opts) + 0.1 * size <= width;
    const lines = [];
    for (const word of text.split(/\s+/).filter(Boolean)) {
      const last = lines[lines.length - 1];
      if (last && fits(`${last} ${word}`)) lines[lines.length - 1] = `${last} ${word}`;
      else lines.push(word);
    }
    if ((lines.length <= 2 && lines.every(fits)) || size <= base * 0.6) return { lines: lines.slice(0, 2), size };
    size -= 1;
  }
}

function render(data, size, { photo }) {
  const { w, h } = size;
  const lay = layouts[size.id] || layouts.portrait;
  const L = 80;
  const R = w - 80;
  const fixtures = (data.fixtures || []).slice(0, MAX_FIXTURES);
  const row = fixtures.length <= 7 ? lay.roomy : lay.tight;

  // ----- Header, stacked down the page like the board's flex column -----
  let y = lay.pad.top;
  const team = lineBox('headline', 39);
  const teamBase = y + team.base;
  y += team.h + lay.title.gap;
  const title = lineBox('display', lay.title.size, 0.95);
  const titleBase = y + title.base;
  y += title.h + lay.date.gap;
  const date = lineBox('display', lay.date.size);
  const dateBase = y + date.base;
  y += date.h + lay.bar.gap;
  const barY = y;
  y += lay.bar.h + lay.list.gap;

  // ----- Fixture rows: team | opposition (H/A) | day + kick-off -----
  const dayOpts = { family: fonts.headline, weight: 500, size: lay.day, letterSpacing: 0.14 };
  const koOpts = { family: fonts.display, weight: 900, size: row.size };
  const oppOpts = { family: fonts.display, weight: 800, size: row.size };
  // Day and KO share a baseline; their group is centred in the row like the board's flex row.
  const koBox = lineBox('display', row.size, 1);
  const dayBox = lineBox('headline', lay.day);
  const above = Math.max(koBox.base, dayBox.base);
  const below = Math.max(koBox.h - koBox.base, dayBox.h - dayBox.base);

  const rowsSvg = fixtures
    .map((f, i) => {
      const top = y + i * (row.rowH + 1); // +1: the 1px divider under each row
      const t = teamById(f.teamId);

      // Team name, wrapped into the left column and centred vertically.
      const wrapped = wrapTeam(t.name.toUpperCase(), lay.team.w, lay.team.size);
      const tl = lineBox('headline', wrapped.size, 1.1);
      const tTop = top + (row.rowH - wrapped.lines.length * tl.h) / 2;
      const teamSvg = wrapped.lines
        .map(
          (line, k) =>
            `<text x="${L}" y="${(tTop + k * tl.h + tl.base).toFixed(1)}" font-family="${esc(fonts.headline)}" font-weight="600" font-size="${wrapped.size}" letter-spacing="${(0.1 * wrapped.size).toFixed(2)}" fill="${colours.gold.hex}">${esc(line)}</text>`,
        )
        .join('');

      // Day + kick-off, right-aligned; the KO box is at least koMin wide.
      const ko = String(f.kickOff ?? '').toUpperCase();
      const day = String(f.day ?? '').toUpperCase();
      const koW = Math.max(lay.koMin, textWidth(ko, koOpts));
      const dayW = day ? textWidth(day, dayOpts) + 0.14 * lay.day : 0;
      const groupW = koW + (day ? 12 + dayW : 0);
      const groupBase = top + (row.rowH - (above + below)) / 2 + above;

      // Opposition fills what's left, cut with "…" if too long.
      const oppX = L + lay.team.w + 24;
      const oppW = R - groupW - 24 - oppX;
      const opp = [f.opposition, f.homeAway === 'A' ? '(A)' : '(H)'].filter(Boolean).join(' ').toUpperCase();
      const oppBase = top + (row.rowH - koBox.h) / 2 + koBox.base;

      return `
  <g>
    ${teamSvg}
    <text x="${oppX}" y="${oppBase.toFixed(1)}" font-family="${esc(fonts.display)}" font-weight="800" font-size="${row.size}" fill="#FFFFFF">${esc(ellipsize(opp, oppW, oppOpts))}</text>
    ${day ? `<text x="${(R - groupW).toFixed(1)}" y="${groupBase.toFixed(1)}" font-family="${esc(fonts.headline)}" font-weight="500" font-size="${lay.day}" letter-spacing="${(0.14 * lay.day).toFixed(2)}" fill="${colours.muted}">${esc(day)}</text>` : ''}
    <text x="${R}" y="${groupBase.toFixed(1)}" text-anchor="end" font-family="${esc(fonts.display)}" font-weight="900" font-size="${row.size}" fill="${colours.gold.hex}">${esc(ko)}</text>
    <rect x="${L}" y="${top + row.rowH}" width="${R - L}" height="1" fill="#FFFFFF" fill-opacity="0.14"/>
  </g>`;
    })
    .join('');

  return `${svgOpen(size, `Weekend fixtures: ${data.dateRange || ''}`)}
  ${defs(size)}
  ${background(size, photo, { shade: 'dense' })}

  ${teamLine(L, +teamBase.toFixed(1), [club.name, 'All teams'])}

  <text x="${L}" y="${titleBase.toFixed(1)}" font-family="${esc(fonts.display)}" font-weight="800" font-size="${lay.title.size}" fill="#FFFFFF">WEEKEND FIXTURES</text>

  <text x="${L}" y="${dateBase.toFixed(1)}" font-family="${esc(fonts.display)}" font-weight="300" font-size="${lay.date.size}" fill="${colours.paleText}">${esc(data.dateRange)}</text>
  ${goldBar(L, barY.toFixed(1), lay.bar.w, lay.bar.h)}

  ${rowsSvg}

  ${risoTexture(size)}
  ${sponsorRow(size, h - lay.pad.bottom, { logoH: lay.sponsors.logoH, labelGap: lay.sponsors.labelGap })}
</svg>`;
}
