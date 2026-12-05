// Turn a poster SVG string into a JPEG (or PNG) the volunteer can download or share.
// An SVG drawn onto a canvas can't fetch anything, so every image and font it uses is
// inlined as a data: URL first.

const FAMILIES = ['Big Shoulders Display', 'Oswald', 'Inter'];
const cache = new Map();

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = reject;
    r.readAsDataURL(blob);
  });
}

async function toDataUrl(url) {
  if (url.startsWith('data:')) return url;
  if (!cache.has(url)) {
    cache.set(
      url,
      fetch(url)
        .then((res) => {
          if (!res.ok) throw new Error(`Could not load ${url} (${res.status})`);
          return res.blob();
        })
        .then(blobToDataUrl),
    );
  }
  return cache.get(url);
}

// @font-face rules for our families, rewritten with inlined font files.
// Reads the rules @fontsource added to the page, so no font paths are hard-coded.
let fontCss = null;
async function embeddedFontCss() {
  if (fontCss) return fontCss;
  const rules = [];
  for (const sheet of Array.from(document.styleSheets)) {
    let list;
    try {
      list = sheet.cssRules;
    } catch {
      continue; // cross-origin sheet
    }
    for (const rule of Array.from(list || [])) {
      if (!(rule instanceof CSSFontFaceRule)) continue;
      const family = rule.style.getPropertyValue('font-family').replace(/["']/g, '').trim();
      if (!FAMILIES.includes(family)) continue;
      const range = rule.style.getPropertyValue('unicode-range');
      // Latin only: keeps the export small and covers every character we use.
      if (range && !/U\+0000-00FF/i.test(range)) continue;
      rules.push(rule);
    }
  }
  const parts = await Promise.all(
    rules.map(async (rule) => {
      const src = rule.style.getPropertyValue('src');
      const m = src.match(/url\(["']?([^"')]+\.woff2)["']?\)/) || src.match(/url\(["']?([^"')]+)["']?\)/);
      if (!m) return '';
      const abs = new URL(m[1], rule.parentStyleSheet?.href || location.href).href;
      const data = await toDataUrl(abs);
      return `@font-face{font-family:'${rule.style.getPropertyValue('font-family').replace(/["']/g, '').trim()}';font-style:${rule.style.getPropertyValue('font-style') || 'normal'};font-weight:${rule.style.getPropertyValue('font-weight') || '400'};src:url(${data}) format('woff2');}`;
    }),
  );
  fontCss = parts.join('');
  return fontCss;
}

// Inline every href="..." image and add the fonts.
export async function selfContainedSvg(svg) {
  const urls = [...new Set([...svg.matchAll(/href="([^"]+)"/g)].map((m) => m[1]).filter((u) => !u.startsWith('data:') && !u.startsWith('#')))];
  const map = new Map(
    await Promise.all(urls.map(async (u) => [u, await toDataUrl(new URL(u.replace(/&amp;/g, '&'), location.href).href)])),
  );
  let out = svg.replace(/href="([^"]+)"/g, (all, u) => (map.has(u) ? `href="${map.get(u)}"` : all));
  const css = await embeddedFontCss().catch(() => '');
  if (css) out = out.replace(/(<svg[^>]*>)/, `$1<style>${css}</style>`);
  return out;
}

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('The poster image could not be drawn'));
    img.src = url;
  });
}

// SVG string -> image Blob at the poster's native size (or `scale` × it for print).
export async function rasterise(svg, { width, height, type = 'image/jpeg', quality = 0.92, scale = 1 } = {}) {
  const full = await selfContainedSvg(svg);
  const url = URL.createObjectURL(new Blob([full], { type: 'image/svg+xml' }));
  try {
    const img = await loadImage(url);
    if (img.decode) await img.decode().catch(() => {});
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const c = canvas.getContext('2d');
    // Safari sometimes paints embedded fonts only on the second draw.
    c.drawImage(img, 0, 0, canvas.width, canvas.height);
    await new Promise((r) => setTimeout(r, 60));
    c.drawImage(img, 0, 0, canvas.width, canvas.height);
    return await new Promise((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Export failed'))), type, quality),
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function download(blob, filename) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

// Phones: hand the image straight to Instagram / WhatsApp etc. Falls back to download.
export async function shareOrDownload(blob, filename, title) {
  const file = new File([blob], filename, { type: blob.type });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title });
      return 'shared';
    } catch (e) {
      if (e && e.name === 'AbortError') return 'cancelled';
    }
  }
  download(blob, filename);
  return 'downloaded';
}

export const canShareFiles = () =>
  typeof navigator !== 'undefined' && !!navigator.canShare && navigator.canShare({ files: [new File([''], 'x.jpg', { type: 'image/jpeg' })] });
