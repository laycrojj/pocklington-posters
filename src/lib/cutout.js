// Featured-player cut-out: photo in, transparent PNG of the player out.
// Everything about *how* the background is removed sits behind removeBackground(), so it
// could switch to in-browser removal later without touching the rest of the tool.
//
// Today it uses the Cloudflare Worker in worker/. Its address comes from VITE_CUTOUT_URL
// (.env.local when developing, a GitHub repository variable for the live site).

const ENDPOINT = (import.meta.env.VITE_CUTOUT_URL || '').replace(/\/$/, '');
const PASS_KEY = 'pocklington-club-passphrase';
const MAX_SIDE = 1600; // long side sent to the Worker: plenty for a 1080-wide poster

export const cutoutAvailable = () => !!ENDPOINT;

// The club passphrase is entered once and remembered in this browser.
export const savedPassphrase = () => localStorage.getItem(PASS_KEY) || '';
export const savePassphrase = (p) => localStorage.setItem(PASS_KEY, p.trim());
export const forgetPassphrase = () => localStorage.removeItem(PASS_KEY);

const MESSAGES = {
  passphrase: "That club passphrase isn't right. Check it with the club and try again.",
  'monthly-limit': "This month's free cut-outs have all been used. Upload a ready-made cut-out PNG instead, or try again next month.",
  'no-person': "Couldn't find a player in that photo. Try one where the player is clear and not too small.",
  'too-big': 'That photo is too large. Try a smaller one.',
  'not-an-image': "That file isn't a photo the tool can read. Try a JPEG or PNG.",
  network: "Couldn't reach the cut-out service. Check your connection and try again.",
  failed: "The cut-out didn't work this time. Try again, or try a different photo.",
};

export class CutoutError extends Error {
  constructor(code) {
    super(MESSAGES[code] || MESSAGES.failed);
    this.code = code;
  }
}

// photo File → { blob, w, h }: a transparent PNG trimmed to the player.
export async function removeBackground(file, { signal } = {}) {
  if (!ENDPOINT) throw new CutoutError('failed');
  const photo = await shrink(file);
  const png = await callWorker(photo, signal);
  return trimToSubject(png);
}

async function callWorker(body, signal) {
  // One retry for a dropped connection or a Cloudflare hiccup; not for a wrong passphrase etc.
  for (let attempt = 0; ; attempt++) {
    let res;
    try {
      res = await fetch(`${ENDPOINT}/cutout`, {
        method: 'POST',
        headers: { 'Content-Type': 'image/jpeg', 'X-Club-Passphrase': savedPassphrase() },
        body,
        signal,
      });
    } catch (e) {
      if (e.name === 'AbortError') throw e;
      if (attempt === 0) continue;
      throw new CutoutError('network');
    }
    if (res.ok) return res.blob();
    const { error } = await res.json().catch(() => ({}));
    if (error === 'passphrase') forgetPassphrase();
    if (res.status >= 500 && attempt === 0) continue;
    throw new CutoutError(error || 'failed');
  }
}

// Phone photos can be 12+ MP; send at most MAX_SIDE px on the long side, as a JPEG.
// createImageBitmap applies the photo's EXIF rotation, so portraits stay upright.
async function shrink(file) {
  const bmp = await createImageBitmap(file).catch(() => {
    throw new CutoutError('not-an-image');
  });
  const k = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bmp.width * k);
  canvas.height = Math.round(bmp.height * k);
  canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new CutoutError('failed'))), 'image/jpeg', 0.9),
  );
}

// Crop away the empty transparent space so the player fills the poster's cut-out area.
// Faint pixels (alpha below 24) don't count, so a little haze doesn't stop the trim.
async function trimToSubject(blob) {
  const bmp = await createImageBitmap(blob);
  const { width: W, height: H } = bmp;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext('2d', { willReadFrequently: true });
  c.drawImage(bmp, 0, 0);
  bmp.close();
  const a = c.getImageData(0, 0, W, H).data;
  let x0 = W, y0 = H, x1 = -1, y1 = -1, solid = 0;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (a[(y * W + x) * 4 + 3] < 24) continue;
      solid++;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
  }
  // Less than 1% of the photo left = nobody (or nearly nobody) was found.
  if (solid < W * H * 0.01) throw new CutoutError('no-person');
  const w = x1 - x0 + 1;
  const h = y1 - y0 + 1;
  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  out.getContext('2d').drawImage(canvas, x0, y0, w, h, 0, 0, w, h);
  const trimmed = await new Promise((resolve, reject) =>
    out.toBlob((b) => (b ? resolve(b) : reject(new CutoutError('failed'))), 'image/png'),
  );
  return { blob: trimmed, w, h };
}
