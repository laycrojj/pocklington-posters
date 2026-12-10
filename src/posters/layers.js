// Shared building blocks for every poster template. Templates are plain functions that
// return an SVG string, so the same markup drives the on-screen preview and the export.
import { colours, fonts, texture, sponsorsFor } from '../config/brand.js';

export const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

// ---------- Text measuring (uses the real loaded fonts when in a browser) ----------
let ctx = null;
export function textWidth(text, { family, weight = 400, size, letterSpacing = 0 }) {
  const str = String(text ?? '');
  if (typeof document !== 'undefined') {
    ctx = ctx || document.createElement('canvas').getContext('2d');
    ctx.font = `${weight} ${size}px ${family}`;
    return ctx.measureText(str).width + letterSpacing * size * Math.max(0, str.length - 1);
  }
  return str.length * size * 0.5; // rough fallback outside a browser
}

// Font metrics (ascent, descent as a fraction of font size) of the loaded fonts. With these,
// a board's CSS (line-height, margins, flex alignment) can be replayed to get exact baselines.
const METRICS = { display: [0.984, 0.213], headline: [1.193, 0.289] };

// The line box CSS gives one line of text: its height, and the baseline's offset from its top.
// lineHeight is a multiple of the font size; leave it out for line-height: normal.
export function lineBox(face, size, lineHeight) {
  const [asc, desc] = METRICS[face];
  const h = lineHeight ? lineHeight * size : (asc + desc) * size;
  return { h, base: (h - (asc + desc) * size) / 2 + asc * size };
}

// Cut text down with "…" until it fits maxWidth (CSS text-overflow: ellipsis).
export function ellipsize(text, maxWidth, opts) {
  const str = String(text ?? '');
  if (textWidth(str, opts) <= maxWidth) return str;
  let n = str.length;
  while (n > 0 && textWidth(str.slice(0, n).trimEnd() + '…', opts) > maxWidth) n--;
  return n ? str.slice(0, n).trimEnd() + '…' : '';
}

// Largest font size (≤ size, ≥ min) at which `text` fits in maxWidth.
export function fitSize(text, maxWidth, opts, min = opts.size * 0.55) {
  let size = opts.size;
  while (size > min && textWidth(text, { ...opts, size }) > maxWidth) size -= 2;
  return size;
}

// ---------- <defs> shared by all posters ----------
export function defs({ w, h }) {
  return `
  <defs>
    <filter id="greyscale" color-interpolation-filters="sRGB">
      <feColorMatrix type="saturate" values="0"/>
      <feComponentTransfer>
        <feFuncR type="linear" slope="1.1" intercept="-0.03"/>
        <feFuncG type="linear" slope="1.1" intercept="-0.03"/>
        <feFuncB type="linear" slope="1.1" intercept="-0.03"/>
      </feComponentTransfer>
    </filter>
    <linearGradient id="shade-standard" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="rgb(2,40,80)" stop-opacity="0.55"/>
      <stop offset="0.4" stop-color="rgb(2,40,80)" stop-opacity="0.62"/>
      <stop offset="0.7" stop-color="rgb(2,22,45)" stop-opacity="0.88"/>
      <stop offset="1" stop-color="rgb(1,11,24)" stop-opacity="0.98"/>
    </linearGradient>
    <linearGradient id="shade-dense" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="rgb(2,40,80)" stop-opacity="0.6"/>
      <stop offset="0.3" stop-color="rgb(2,30,62)" stop-opacity="0.82"/>
      <stop offset="0.58" stop-color="rgb(2,22,45)" stop-opacity="0.92"/>
      <stop offset="1" stop-color="rgb(1,11,24)" stop-opacity="0.98"/>
    </linearGradient>
    <linearGradient id="shade-sheet" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="rgb(2,40,80)" stop-opacity="0.6"/>
      <stop offset="0.32" stop-color="rgb(2,30,62)" stop-opacity="0.82"/>
      <stop offset="0.6" stop-color="rgb(2,22,45)" stop-opacity="0.92"/>
      <stop offset="1" stop-color="rgb(1,11,24)" stop-opacity="0.98"/>
    </linearGradient>
    <linearGradient id="sponsor-band" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="rgb(1,11,24)" stop-opacity="0"/>
      <stop offset="0.45" stop-color="rgb(1,11,24)" stop-opacity="0.92"/>
      <stop offset="1" stop-color="rgb(1,11,24)" stop-opacity="0.98"/>
    </linearGradient>
    <pattern id="grain" width="540" height="540" patternUnits="userSpaceOnUse">
      <image href="${texture.grain}" width="540" height="540"/>
    </pattern>
    <pattern id="halftone" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(15)">
      <circle cx="3.5" cy="3.5" r="1.5" fill="#000" fill-opacity="0.55"/>
    </pattern>
    <linearGradient id="halftone-fade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0.35" stop-color="#fff" stop-opacity="0"/>
      <stop offset="1" stop-color="#fff" stop-opacity="1"/>
    </linearGradient>
    <mask id="halftone-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}">
      <rect width="${w}" height="${h}" fill="url(#halftone-fade)"/>
    </mask>
    <radialGradient id="vignette" cx="0.5" cy="0.45" r="0.75">
      <stop offset="0.55" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity="0.5"/>
    </radialGradient>
  </defs>`;
}

// ---------- Background: greyscale photo, blue multiply tint, darkening gradient ----------
export function background({ w, h }, photo, { shade = 'standard' } = {}) {
  let img = '';
  if (photo && photo.src) {
    // "cover" crop around the photo's focus point
    const scale = Math.max(w / photo.w, h / photo.h);
    const pw = photo.w * scale;
    const ph = photo.h * scale;
    const x = Math.min(0, Math.max(w - pw, w / 2 - pw * (photo.focusX ?? 0.5)));
    const y = Math.min(0, Math.max(h - ph, h / 2 - ph * (photo.focusY ?? 0.5)));
    img = `<image href="${esc(photo.src)}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${pw.toFixed(1)}" height="${ph.toFixed(1)}" preserveAspectRatio="none" filter="url(#greyscale)"/>`;
  }
  return `
  <rect width="${w}" height="${h}" fill="${colours.ink}"/>
  ${img}
  <rect width="${w}" height="${h}" fill="${colours.tint}" style="mix-blend-mode:multiply"/>
  <rect width="${w}" height="${h}" fill="url(#shade-${shade})"/>`;
}

// ---------- Riso texture (approved "Subtle", reduced). Goes above artwork, below sponsors ----------
export function risoTexture({ w, h }) {
  return `
  <g pointer-events="none">
    <rect width="${w}" height="${h}" fill="#2A3D52" opacity="0.245" style="mix-blend-mode:lighten"/>
    <rect width="${w}" height="${h}" fill="#F2E6CC" opacity="0.07" style="mix-blend-mode:multiply"/>
    <rect width="${w}" height="${h}" fill="url(#halftone)" mask="url(#halftone-mask)" opacity="0.126" style="mix-blend-mode:multiply"/>
    <image href="${texture.mottle}" width="${w}" height="${h}" preserveAspectRatio="none" opacity="0.35" style="mix-blend-mode:soft-light"/>
    <rect width="${w}" height="${h}" fill="url(#grain)" opacity="0.385" style="mix-blend-mode:overlay"/>
    <image href="${texture.speckle}" width="${w}" height="${h}" preserveAspectRatio="none" opacity="0.385"/>
    <rect width="${w}" height="${h}" fill="url(#vignette)" opacity="0.49" style="mix-blend-mode:multiply"/>
  </g>`;
}

// ---------- Team line: "1ST XV · [LEAGUE]" in gold ----------
export function teamLine(x, baseline, parts) {
  const items = parts.filter(Boolean);
  const opts = { family: fonts.headline, weight: 600, size: 39, letterSpacing: 0.14 };
  let cx = x;
  let out = '';
  items.forEach((t, i) => {
    const text = String(t).toUpperCase();
    out += `<text x="${cx}" y="${baseline}" font-family="${esc(fonts.headline)}" font-weight="600" font-size="39" letter-spacing="${(0.14 * 39).toFixed(2)}" fill="${colours.gold.hex}">${esc(text)}</text>`;
    cx += textWidth(text, opts) + 0.14 * 39; // trailing letter-space
    if (i < items.length - 1) {
      out += `<circle cx="${(cx + 14).toFixed(1)}" cy="${baseline - 14}" r="4.5" fill="${colours.gold.hex}"/>`;
      cx += 34;
    }
  });
  return out;
}

export const goldBar = (x, y, width = 240, height = 6) =>
  `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${colours.gold.hex}"/>`;

// ---------- Sponsors: label + logos in one centred row, drawn last (above texture) ----------
// team = the poster's team; leave it out on Weekend Fixtures. Which logos show, and their order
// (main sponsors in the middle), comes from sponsorsFor in brand.js.
// labelGap = the board's CSS gap between the "Our sponsors" label and the logos.
export function sponsorRow({ w }, bottom, { logoH = 58, gap = 48, labelGap = 18, team = null, list = sponsorsFor(team) } = {}) {
  if (!list.length) return '';
  // Too many logos for the 80px margins: shrink them all (and the gaps) until the row fits.
  const natural = list.reduce((a, s) => a + (s.w / s.h) * logoH, 0) + gap * (list.length - 1);
  const scale = Math.min(1, (w - 160) / natural);
  logoH *= scale;
  gap *= scale;
  const widths = list.map((s) => (s.w / s.h) * logoH);
  const total = widths.reduce((a, b) => a + b, 0) + gap * (list.length - 1);
  let x = (w - total) / 2;
  const top = bottom - logoH;
  const logos = list
    .map((s, i) => {
      const el = `<image href="${esc(s.src)}" x="${x.toFixed(1)}" y="${top}" width="${widths[i].toFixed(1)}" height="${logoH}"/>`;
      x += widths[i] + gap;
      return el;
    })
    .join('');
  return `
  <g>
    <text x="${w / 2}" y="${(top - labelGap - (lineBox('headline', 18).h - lineBox('headline', 18).base)).toFixed(1)}" text-anchor="middle" font-family="${esc(fonts.headline)}" font-weight="500" font-size="18" letter-spacing="3.6" fill="${colours.muted}">OUR SPONSORS</text>
    ${logos}
  </g>`;
}

export const svgOpen = ({ w, h }, title) =>
  `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}">`;
