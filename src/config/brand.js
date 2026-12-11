// Single source of truth for the Pocklington RUFC brand.
// Read by both the poster templates and the brand page, so they never drift.

import { teams } from './teams.js';

const BASE = (import.meta.env && import.meta.env.BASE_URL) || '/';
export const asset = (path) => BASE + path.replace(/^\//, '');

export const club = {
  name: 'Pocklington RUFC',
  shortName: 'Pocklington',
  homeGround: 'Percy Road',
  hashtag: '#[ClubHashtag]',
};

export const colours = {
  blue: { name: 'Pocklington Blue', hex: '#02407D', rgb: '2, 64, 125', cmyk: '98 49 0 51' },
  gold: { name: 'Pocklington Gold', hex: '#FDCC66', rgb: '253, 204, 102', cmyk: '0 19 60 1' },
  white: { name: 'White', hex: '#FFFFFF', rgb: '255, 255, 255', cmyk: '0 0 0 0' },
  // Poster working colours
  ink: '#010B18', // near-black base under the photo
  tint: '#1D5CA6', // multiply tint over the greyscale photo
  paleText: '#DCE4F0', // date / venue lines
  muted: '#A9B8CC', // opposition, labels
};

export const sectionAccents = {
  mens: '#1F4FA3',
  womens: '#A8285E',
  juniors: '#1F7A45',
  vets: '#5B606B',
};

// Font family names as registered by @fontsource (see main.js).
export const fonts = {
  display: "'Big Shoulders Display', 'Big Shoulders', Oswald, Impact, sans-serif",
  headline: "Oswald, 'Arial Narrow', sans-serif",
  body: "Inter, system-ui, sans-serif",
};

export const crest = {
  fullColour: asset('assets/crest/pocklington-crest-full-colour.svg'),
  white: asset('assets/crest/pocklington-crest-white.svg'),
  black: asset('assets/crest/pocklington-crest-black.svg'),
};

// Riso texture tiles (see posters/layers.js for how they're used).
export const texture = {
  grain: asset('assets/texture/grain.png'),
  mottle: asset('assets/texture/mottle.png'),
  speckle: asset('assets/texture/speckle.png'),
};

// Sponsors shown in the bottom row of the posters. w/h = the logo file's pixel size.
// - teams: the team ids (from teams.js) a sponsor appears for, e.g. ['womens', 'vets'], or a
//   single id such as 'womens'. Leave it out and the sponsor is on no team's posters (only on
//   Weekend Fixtures, if showOnWeekendFixtures is set).
// - main: true = a main sponsor, placed in the middle of the row. Position only: which posters
//   it appears on is still decided by teams.
// - showOnWeekendFixtures: true = also shown on the club-wide Weekend Fixtures poster.
export const sponsors = [
  {
    name: 'Churchill Tyres',
    src: asset('assets/sponsors/churchill-tyres.png'),
    w: 524,
    h: 104,
    main: true,
    teams: ['1st-xv','2nd-xv','3rd-xv'],
    showOnWeekendFixtures: true,
  },
  {
    name: 'Sweetmove',
    src: asset('assets/sponsors/sweetmove.png'),
    w: 300,
    h: 169,
    main: true,
    teams: ['womens'],
    showOnWeekendFixtures: true,
  },
  {
    name: 'Laveracks',
    src: asset('assets/sponsors/laveracks.png'),
    w: 414,
    h: 240,
    main: true,
    showOnWeekendFixtures: true,
  },
  {
    name: 'Cooper\'s Marquees',
    src: asset('assets/sponsors/coopers-marquees.png'),
    w: 731,
    h: 240,
  },
  {
    name: 'Taylor Rose',
    src: asset('assets/sponsors/taylor-rose.png'),
    w: 670,
    h: 240,
  },
  {
    name: 'Newlay',
    src: asset('assets/sponsors/newlay.png'),
    w: 216,
    h: 53,
  },
  {
    name: 'Mass Architecture',
    src: asset('assets/sponsors/mass-architecture.png'),
    w: 468,
    h: 240,
  },
  {
    name: 'Langhan Roofing',
    src: asset('assets/sponsors/langhan-roofing.png'),
    w: 416,
    h: 240,
  },
];

// Background photo library. focusX/focusY (0–1) = the point to keep in frame when cropping.
export const photos = [
  {
    id: 'match-action-01',
    label: 'Match action · ball carrier',
    src: asset('assets/photos/match-action-01.jpg'),
    w: 1620,
    h: 1080,
    focusX: 0.58,
    focusY: 0.5,
  },
];

// The sponsors for a poster, in display order. team = the poster's team; null = Weekend Fixtures.
export function sponsorsFor(team) {
  const list = sponsors.filter((s) =>
    team ? sponsorTeams(s).includes(team.id) : s.showOnWeekendFixtures,
  );
  return mainInTheMiddle(list);
}

// A sponsor's team ids as a list, whether written as one id or several.
const sponsorTeams = (s) => [].concat(s.teams ?? []);

// Catch typos early: a misspelt team id would quietly hide the sponsor from every poster.
const teamIds = new Set(teams.map((t) => t.id));
for (const s of sponsors) {
  for (const id of sponsorTeams(s)) {
    if (!teamIds.has(id)) console.warn(`Sponsor "${s.name}" lists unknown team "${id}". Team ids are: ${[...teamIds].join(', ')}`);
  }
}

// Main sponsors go in the middle; the others are split either side, keeping their order, at the
// point where the two sides come closest to the same width, so the main logos sit near the centre.
function mainInTheMiddle(list) {
  const main = list.filter((s) => s.main);
  const others = list.filter((s) => !s.main);
  if (!main.length) return others;
  const width = (s) => s.w / s.h; // logos share a height, so width follows the aspect ratio
  const total = others.reduce((a, s) => a + width(s), 0);
  let best = 0;
  let bestDiff = Infinity;
  let left = 0;
  for (let k = 0; k <= others.length; k++) {
    const diff = Math.abs(total - 2 * left);
    if (diff < bestDiff) [best, bestDiff] = [k, diff];
    if (k < others.length) left += width(others[k]);
  }
  return [...others.slice(0, best), ...main, ...others.slice(best)];
}
