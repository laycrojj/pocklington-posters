// Match Day (pre-match) poster. Approved designs on the poster canvas:
// "Match Day" (1080×1350), "Match Day · square" (1080×1080), "Match Day · story" (1080×1920).
import { colours, fonts, club } from '../../config/brand.js';
import { esc, fitSize, textWidth, defs, background, risoTexture, teamLine, goldBar, sponsorRow, svgOpen } from '../layers.js';

// One layout per size, matching each board rather than scaling the portrait.
// Baselines come from replaying each board's CSS with the real font metrics
// (Big Shoulders ascent 0.984 / descent 0.213, Oswald 1.193 / 0.289); see docs/project-plan.md §3.
// The teams block is bottom-aligned, so the kick-off baseline sits ~4px below the second name's.
const layouts = {
  portrait: {
    team: 143,
    title: { size: 228, lines: [{ y: 370, parts: ['MATCH'] }, { y: 587, parts: ['DAY'] }] },
    date: { size: 44, y: 694 },
    bar: { y: 728, w: 240, h: 6 },
    names: 104,
    v: 72,
    rows: [877, 984],
    ko: { size: 176, y: 988, label: 22, labelY: 838 },
    sponsors: { bottom: 1278, logoH: 58 },
  },
  // Square: title on one line, with a 0.22em gap between MATCH and DAY.
  square: {
    team: 127,
    title: { size: 150, lines: [{ y: 281, parts: ['MATCH', 'DAY'] }] },
    date: { size: 40, y: 360 },
    bar: { y: 388, w: 240, h: 6 },
    names: 100,
    v: 68,
    rows: [526, 630],
    ko: { size: 170, y: 634, label: 22, labelY: 488 },
    sponsors: { bottom: 1024, logoH: 54 },
  },
  // Instagram covers the top ~250px and bottom ~300px, so all text and sponsors sit in y 290–1620.
  story: {
    team: 337,
    title: { size: 248, lines: [{ y: 581, parts: ['MATCH'] }, { y: 817, parts: ['DAY'] }] },
    date: { size: 48, y: 934 },
    bar: { y: 972, w: 260, h: 7 },
    names: 112,
    v: 78,
    rows: [1145, 1260],
    ko: { size: 196, y: 1264, label: 24, labelY: 1097 },
    sponsors: { bottom: 1620, logoH: 58 },
  },
};

export const matchDay = {
  id: 'match-day',
  name: 'Match Day',
  sizes: Object.keys(layouts),
  defaults: {
    teamId: '1st-xv',
    league: '', // filled from the team in teams.js
    date: 'Saturday 5th December',
    venue: 'Percy Road',
    opposition: 'Dinnington',
    homeAway: 'H',
    kickOff: '3pm',
    photoId: 'match-action-01',
  },
  render,
};

function render(data, size, { team, photo }) {
  const { w } = size;
  const lay = layouts[size.id] || layouts.portrait;
  const L = 80; // side margin
  const R = w - 80;
  const away = data.homeAway === 'A';
  const ha = away ? '(A)' : '(H)';

  // Kick-off: label and big gold time, right-aligned.
  const ko = String(data.kickOff ?? '').toUpperCase();
  const koW = textWidth(ko, { family: fonts.display, weight: 900, size: lay.ko.size });
  const labelOpts = { family: fonts.headline, weight: 600, size: lay.ko.label, letterSpacing: 0.18 };
  // CSS letter-spacing also trails the last letter, so the label stops one spacing short of the edge.
  const labelX = R - textWidth('KICK-OFF', labelOpts) - 0.18 * lay.ko.label;

  // Home side first; Pocklington always white, opposition muted.
  const us = { name: club.shortName, fill: '#FFFFFF' };
  const them = { name: data.opposition, fill: colours.muted };
  const [first, second] = away ? [them, us] : [us, them];

  // Both names share one size; the second row also carries the "v".
  const display = { family: fonts.display, weight: 800, size: lay.names };
  const vW = textWidth('v', { family: fonts.display, weight: 300, size: lay.v });
  const colW = R - L - koW - 32;
  const upper = (s) => String(s ?? '').toUpperCase();
  const nameSize = Math.min(
    fitSize(upper(first.name), colW, display, 60),
    fitSize(upper(second.name), colW - vW - 18, display, 60),
  );
  const nameText = (x, y, t) =>
    `<text x="${x}" y="${y}" font-family="${esc(fonts.display)}" font-weight="800" font-size="${nameSize}" fill="${t.fill}">${esc(upper(t.name))}</text>`;

  const teamsSvg = `
  ${nameText(L, lay.rows[0], first)}
  <text x="${L}" y="${lay.rows[1]}" font-family="${esc(fonts.display)}" font-weight="300" font-size="${lay.v}" fill="${colours.gold.hex}">v</text>
  ${nameText((L + vW + 18).toFixed(1), lay.rows[1], second)}
  <text x="${labelX.toFixed(1)}" y="${lay.ko.labelY}" font-family="${esc(fonts.headline)}" font-weight="600" font-size="${lay.ko.label}" letter-spacing="${(0.18 * lay.ko.label).toFixed(2)}" fill="${colours.paleText}">KICK-OFF</text>
  <text x="${R}" y="${lay.ko.y}" text-anchor="end" font-family="${esc(fonts.display)}" font-weight="900" font-size="${lay.ko.size}" fill="${colours.gold.hex}">${esc(ko)}</text>`;

  // Title: "MATCH / DAY (H)", or "MATCH DAY (H)" on one line for square.
  const titleOpts = { family: fonts.display, weight: 800, size: lay.title.size };
  const titleSvg = lay.title.lines
    .map((line) => {
      const parts = line.parts.map((p) => (p === 'DAY' ? `DAY ${ha}` : p));
      let x = L;
      return parts
        .map((p) => {
          const span = `<tspan x="${x.toFixed(1)}" y="${line.y}">${p}</tspan>`;
          x += textWidth(p, titleOpts) + 0.22 * lay.title.size;
          return span;
        })
        .join('');
    })
    .join('');

  const dateLine = [data.date, data.venue].filter(Boolean).join(' · ');
  const label = away
    ? `Match day: ${data.opposition} v ${club.shortName}, kick-off ${data.kickOff}`
    : `Match day: ${club.shortName} v ${data.opposition}, kick-off ${data.kickOff}`;

  return `${svgOpen(size, label)}
  ${defs(size)}
  ${background(size, photo)}

  ${teamLine(L, lay.team, [team.name, data.league])}

  <text font-family="${esc(fonts.display)}" font-weight="800" font-size="${lay.title.size}" fill="#FFFFFF">${titleSvg}</text>

  <text x="${L}" y="${lay.date.y}" font-family="${esc(fonts.display)}" font-weight="300" font-size="${lay.date.size}" fill="${colours.paleText}">${esc(dateLine)}</text>
  ${goldBar(L, lay.bar.y, lay.bar.w, lay.bar.h)}

  ${teamsSvg}

  ${risoTexture(size)}
  ${sponsorRow(size, lay.sponsors.bottom, { logoH: lay.sponsors.logoH, team })}
</svg>`;
}
