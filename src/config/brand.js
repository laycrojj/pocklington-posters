// Single source of truth for the Pocklington RUFC brand.
// Read by both the poster templates and the brand page, so they never drift.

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

// Sponsors shown in the bottom row of every poster. w/h = the logo file's pixel size.
export const sponsors = [
  { name: 'Churchill Tyres', src: asset('assets/sponsors/churchill-tyres.png'), w: 524, h: 104 },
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
