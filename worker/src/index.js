// Featured-player cut-out: takes a photo, returns a transparent PNG of the person in it.
// Background removal is Cloudflare Images' `segment: "foreground"`, called through the
// Images binding so the photo never has to be hosted anywhere.
//
// POST /cutout   body: the photo (JPEG, PNG or WebP)   header X-Club-Passphrase: <passphrase>
// Errors come back as JSON { error: <code> } so the poster tool can show a friendly message.

const MAX_BYTES = 10 * 1024 * 1024; // the tool sends ≤1600px JPEGs, well under this

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const allowed = String(env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
    const cors = allowed.includes(origin)
      ? {
          'Access-Control-Allow-Origin': origin,
          'Access-Control-Allow-Methods': 'POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, X-Club-Passphrase',
          'Access-Control-Max-Age': '86400',
          Vary: 'Origin',
        }
      : null;
    const fail = (status, error) =>
      Response.json({ error }, { status, headers: { ...cors, 'Cache-Control': 'no-store' } });

    if (new URL(request.url).pathname !== '/cutout') return fail(404, 'not-found');
    // Only the poster tool's own pages may call this (stops other sites using it from a browser).
    if (!cors) return fail(403, 'origin');
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (request.method !== 'POST') return fail(405, 'method');

    // The club passphrase stops strangers using up the free monthly allowance.
    if (!env.CLUB_PASSPHRASE) return fail(500, 'not-configured');
    if (!(await sameText(request.headers.get('X-Club-Passphrase') || '', env.CLUB_PASSPHRASE))) {
      return fail(401, 'passphrase');
    }

    if (Number(request.headers.get('Content-Length') || 0) > MAX_BYTES) return fail(413, 'too-big');
    const bytes = await request.arrayBuffer();
    if (!bytes.byteLength) return fail(400, 'empty');
    if (bytes.byteLength > MAX_BYTES) return fail(413, 'too-big');
    if (!isImage(new Uint8Array(bytes, 0, Math.min(12, bytes.byteLength)))) return fail(415, 'not-an-image');

    try {
      const result = await env.IMAGES.input(new Blob([bytes]).stream())
        .transform({ segment: 'foreground' })
        .output({ format: 'image/png' });
      const res = result.response();
      const headers = new Headers(res.headers);
      for (const [k, v] of Object.entries(cors)) headers.set(k, v);
      headers.set('Cache-Control', 'no-store'); // photos of players: never cache
      return new Response(res.body, { status: 200, headers });
    } catch (e) {
      const message = String((e && e.message) || e);
      // 9422 = the free plan's 5,000 transformations for the month are used up.
      if (message.includes('9422')) return fail(429, 'monthly-limit');
      console.error('Cut-out failed:', message);
      return fail(502, 'failed');
    }
  },
};

// Compare without leaking how much of the passphrase matched (hash first so lengths match).
async function sameText(a, b) {
  const enc = new TextEncoder();
  const [ha, hb] = await Promise.all([a, b].map((s) => crypto.subtle.digest('SHA-256', enc.encode(s))));
  return crypto.subtle.timingSafeEqual(ha, hb);
}

// JPEG, PNG or WebP, by their first bytes.
function isImage(b) {
  const jpeg = b[0] === 0xff && b[1] === 0xd8;
  const png = b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47;
  const webp = b[0] === 0x52 && b[1] === 0x49 && b[8] === 0x57 && b[9] === 0x45;
  return jpeg || png || webp;
}
