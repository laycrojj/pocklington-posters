// Final Score (result) poster. Approved design: "Final Score A", 1080×1350.
import { colours, fonts, club } from '../../config/brand.js';
import { esc, fitSize, textWidth, defs, background, risoTexture, teamLine, goldBar, sponsorRow, svgOpen } from '../layers.js';

export const finalScore = {
  id: 'final-score',
  name: 'Final Score',
  sizes: ['portrait'],
  defaults: {
    teamId: '1st-xv',
    league: '[League]',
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
  const { w, h } = size;
  const L = 80; // side margin
  const R = w - 80;

  const display = { family: fonts.display, weight: 800 };
  const scoreOpts = { family: fonts.display, weight: 900, size: 176 };

  // Scoreline rows: Pocklington always first (white, gold score), opposition muted.
  const rows = [
    { name: club.shortName, score: data.ourScore, nameFill: '#FFFFFF', scoreFill: colours.gold.hex },
    { name: data.opposition, score: data.theirScore, nameFill: colours.muted, scoreFill: colours.muted },
  ];
  const scoreW = Math.max(...rows.map((r) => textWidth(String(r.score ?? ''), scoreOpts)));
  // Both team names share one size so the rows look even.
  const nameMax = R - L - scoreW - 32;
  const nameSize = Math.min(
    ...rows.map((r) => fitSize(String(r.name ?? '').toUpperCase(), nameMax, { ...display, size: 104 }, 60)),
  );

  const rowBase = [900, 1085];
  const rowsSvg = rows
    .map(
      (r, i) => `
    <text x="${L}" y="${rowBase[i]}" font-family="${esc(fonts.display)}" font-weight="800" font-size="${nameSize}" fill="${r.nameFill}">${esc(String(r.name ?? '').toUpperCase())}</text>
    <text x="${R}" y="${rowBase[i]}" text-anchor="end" font-family="${esc(fonts.display)}" font-weight="900" font-size="176" fill="${r.scoreFill}">${esc(r.score)}</text>`,
    )
    .join('');

  const dateLine = [data.date, data.venue].filter(Boolean).join(' · ');

  return `${svgOpen(size, `Final score: ${club.shortName} ${data.ourScore}, ${data.opposition} ${data.theirScore}`)}
  ${defs(size)}
  ${background(size, photo)}

  ${teamLine(L, 138, [team.name, data.league])}

  <text font-family="${esc(fonts.display)}" font-weight="800" font-size="228" fill="#FFFFFF">
    <tspan x="${L}" y="362">FINAL</tspan>
    <tspan x="${L}" y="579">SCORE</tspan>
  </text>

  <text x="${L}" y="668" font-family="${esc(fonts.display)}" font-weight="300" font-size="44" fill="${colours.paleText}">${esc(dateLine)}</text>
  ${goldBar(L, 700)}

  ${rowsSvg}
  <rect x="${L}" y="922" width="${R - L}" height="2" fill="#FFFFFF" fill-opacity="0.16"/>

  ${risoTexture(size)}
  ${sponsorRow(size, h - 72)}
</svg>`;
}
