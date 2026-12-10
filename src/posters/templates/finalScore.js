// Final Score (result) poster. Approved designs on the poster canvas:
// "Final Score A" (1080×1350), "Final Score · square" (1080×1080), "Final Score · story" (1080×1920).
import { colours, fonts, club } from '../../config/brand.js';
import { esc, fitSize, textWidth, defs, background, risoTexture, teamLine, goldBar, sponsorRow, svgOpen } from '../layers.js';

// One layout per size, matching each board rather than scaling the portrait.
// Square and story baselines come from replaying the boards' CSS (see docs/project-plan.md §3
// "Other sizes") with the real font metrics: Big Shoulders ascent 0.984 / descent 0.213,
// Oswald 1.193 / 0.289. Names sit ~4px above the score baseline because of their shorter line box.
const layouts = {
  portrait: {
    team: 138,
    title: { size: 228, lines: [{ text: 'FINAL', y: 362 }, { text: 'SCORE', y: 579 }] },
    date: { size: 44, y: 668 },
    bar: { y: 700, w: 240, h: 6 },
    names: 104,
    score: 176,
    rows: [{ name: 900, score: 900 }, { name: 1085, score: 1085 }],
    divider: 922,
    sponsors: { bottom: 1278, logoH: 58 },
  },
  square: {
    team: 127,
    title: { size: 176, lines: [{ text: 'FINAL SCORE', y: 303 }] },
    date: { size: 40, y: 384 },
    bar: { y: 413, w: 240, h: 6 },
    names: 100,
    score: 170,
    rows: [{ name: 596, score: 600 }, { name: 774, score: 778 }],
    divider: 621,
    sponsors: { bottom: 1024, logoH: 54 },
  },
  // Instagram covers the top ~250px and bottom ~300px, so all text and sponsors sit in y 290–1620.
  story: {
    team: 337,
    title: { size: 248, lines: [{ text: 'FINAL', y: 581 }, { text: 'SCORE', y: 817 }] },
    date: { size: 48, y: 934 },
    bar: { y: 972, w: 260, h: 7 },
    names: 112,
    score: 196,
    rows: [{ name: 1201, score: 1205 }, { name: 1400, score: 1404 }],
    divider: 1226,
    sponsors: { bottom: 1620, logoH: 58 },
  },
};

export const finalScore = {
  id: 'final-score',
  name: 'Final Score',
  sizes: Object.keys(layouts),
  defaults: {
    teamId: '1st-xv',
    league: '', // filled from the team in teams.js
    date: '28th November',
    venue: 'Percy Road',
    opposition: 'Dinnington',
    ourScore: '27',
    theirScore: '8',
    photoId: 'match-action-01',
  },
  render,
};

function render(data, size, { team, photo }) {
  const { w } = size;
  const lay = layouts[size.id] || layouts.portrait;
  const L = 80; // side margin
  const R = w - 80;

  const display = { family: fonts.display, weight: 800 };
  const scoreOpts = { family: fonts.display, weight: 900, size: lay.score };

  // Scoreline rows: Pocklington always first (white, gold score), opposition muted.
  const rows = [
    { name: club.shortName, score: data.ourScore, nameFill: '#FFFFFF', scoreFill: colours.gold.hex },
    { name: data.opposition, score: data.theirScore, nameFill: colours.muted, scoreFill: colours.muted },
  ];
  const scoreW = Math.max(...rows.map((r) => textWidth(String(r.score ?? ''), scoreOpts)));
  // Both team names share one size so the rows look even.
  const nameMax = R - L - scoreW - 32;
  const nameSize = Math.min(
    ...rows.map((r) => fitSize(String(r.name ?? '').toUpperCase(), nameMax, { ...display, size: lay.names }, 60)),
  );

  const rowsSvg = rows
    .map(
      (r, i) => `
    <text x="${L}" y="${lay.rows[i].name}" font-family="${esc(fonts.display)}" font-weight="800" font-size="${nameSize}" fill="${r.nameFill}">${esc(String(r.name ?? '').toUpperCase())}</text>
    <text x="${R}" y="${lay.rows[i].score}" text-anchor="end" font-family="${esc(fonts.display)}" font-weight="900" font-size="${lay.score}" fill="${r.scoreFill}">${esc(r.score)}</text>`,
    )
    .join('');

  const titleSvg = lay.title.lines.map((l) => `<tspan x="${L}" y="${l.y}">${l.text}</tspan>`).join('');
  const dateLine = [data.date, data.venue].filter(Boolean).join(' · ');

  return `${svgOpen(size, `Final score: ${club.shortName} ${data.ourScore}, ${data.opposition} ${data.theirScore}`)}
  ${defs(size)}
  ${background(size, photo)}

  ${teamLine(L, lay.team, [team.name, data.league])}

  <text font-family="${esc(fonts.display)}" font-weight="800" font-size="${lay.title.size}" fill="#FFFFFF">${titleSvg}</text>

  <text x="${L}" y="${lay.date.y}" font-family="${esc(fonts.display)}" font-weight="300" font-size="${lay.date.size}" fill="${colours.paleText}">${esc(dateLine)}</text>
  ${goldBar(L, lay.bar.y, lay.bar.w, lay.bar.h)}

  ${rowsSvg}
  <rect x="${L}" y="${lay.divider}" width="${R - L}" height="2" fill="#FFFFFF" fill-opacity="0.16"/>

  ${risoTexture(size)}
  ${sponsorRow(size, lay.sponsors.bottom, { logoH: lay.sponsors.logoH, team })}
</svg>`;
}
