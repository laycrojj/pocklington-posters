<script setup>
import { ref, reactive, computed, watch, onMounted } from 'vue';
import { templates, templateById, renderPoster } from '../posters/index.js';
import { sizes } from '../posters/sizes.js';
import { teams, teamById } from '../config/teams.js';
import { photos } from '../config/brand.js';
import { loadDraft, saveDraft, clearDraft } from '../lib/drafts.js';
import FixturesFields from '../components/FixturesFields.vue';
import TeamSheetFields from '../components/TeamSheetFields.vue';
import { crowdedOnSquare } from '../posters/templates/teamSheet.js';
import { rasterise, shareOrDownload, download, canShareFiles } from '../lib/export.js';

const templateId = ref('final-score');
const sizeId = ref('portrait');
const tpl = computed(() => templateById(templateId.value));
const sizeReady = (id) => tpl.value.sizes.includes(id);
// Switching to a poster without this size's layout yet drops back to portrait.
watch(tpl, () => {
  if (!sizeReady(sizeId.value)) sizeId.value = 'portrait';
});

// Defaults hold arrays (fixtures, players), so the form gets its own deep copy.
// The league comes from the team's entry in teams.js.
function freshDefaults() {
  const d = JSON.parse(JSON.stringify(tpl.value.defaults));
  if ('league' in d) d.league = teamById(d.teamId).league;
  return d;
}
// Picking a different team brings in its league; the box can still be edited after.
function onTeamChange() {
  if (has('league')) form.league = teamById(form.teamId).league;
}
const form = reactive({ ...freshDefaults(), ...(loadDraft(templateId.value) || {}) });
watch(form, () => saveDraft(templateId.value, form), { deep: true });
// Each poster type has its own fields and its own draft.
watch(templateId, (id) => {
  for (const k of Object.keys(form)) delete form[k];
  Object.assign(form, { ...freshDefaults(), ...(loadDraft(id) || {}) });
});
const has = (field) => field in tpl.value.defaults;

function resetForm() {
  clearDraft(templateId.value);
  for (const k of Object.keys(form)) delete form[k];
  Object.assign(form, freshDefaults());
}

// Re-render once the brand fonts have loaded so text is measured with the real fonts.
const fontsReady = ref(false);
onMounted(async () => {
  await document.fonts.ready;
  fontsReady.value = true;
});

const previewStyle = computed(() => {
  const { w, h } = sizes[sizeId.value];
  return { aspectRatio: `${w} / ${h}`, width: `min(100%, 560px, calc(80vh * ${w} / ${h}))` };
});

const svg = computed(() => {
  fontsReady.value; // dependency
  return renderPoster(templateId.value, form, sizeId.value);
});

// ----- Drag the featured player around the preview (Team Sheet) -----
// The template says where the player is drawn (playerRect) and how a drag moves it (movePlacement),
// so the limits live in one place. Positions are worked out in poster pixels.
const previewEl = ref(null);
const canDrag = computed(() => !!(tpl.value.playerRect && form.cutout));
const overPlayer = ref(false);
const dragging = ref(false);
let drag = null;
let frame = 0;

function posterPoint(e) {
  const r = previewEl.value.getBoundingClientRect();
  const s = sizes[sizeId.value];
  return { x: ((e.clientX - r.left) * s.w) / r.width, y: ((e.clientY - r.top) * s.h) / r.height };
}
function onPlayer(pt) {
  const r = tpl.value.playerRect(form, sizes[sizeId.value]);
  return !!r && pt.x >= r.x && pt.x <= r.x + r.w && pt.y >= r.y && pt.y <= r.y + r.h;
}
function onPointerDown(e) {
  if (!canDrag.value || e.button > 0) return;
  const start = posterPoint(e);
  if (!onPlayer(start)) return;
  e.preventDefault();
  previewEl.value.setPointerCapture(e.pointerId);
  drag = { id: e.pointerId, start, from: { ...form.placement } };
  dragging.value = true;
}
function onPointerMove(e) {
  if (!canDrag.value) return;
  if (!drag) {
    if (e.pointerType === 'mouse') overPlayer.value = onPlayer(posterPoint(e));
    return;
  }
  if (e.pointerId !== drag.id) return;
  const pt = posterPoint(e);
  cancelAnimationFrame(frame); // at most one re-render per screen refresh
  frame = requestAnimationFrame(() => {
    if (!drag) return;
    form.placement = tpl.value.movePlacement(drag.from, pt.x - drag.start.x, pt.y - drag.start.y, form.cutout, sizes[sizeId.value]);
  });
}
function onPointerUp(e) {
  if (!drag || e.pointerId !== drag.id) return;
  drag = null;
  dragging.value = false;
}

// ----- Own photo upload (stays on this device) -----
function onPhoto(e) {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => {
    form.photo = { src: url, w: img.naturalWidth, h: img.naturalHeight, focusX: 0.5, focusY: 0.5 };
  };
  img.src = url;
}
function useLibraryPhoto(id) {
  form.photo = null;
  form.photoId = id;
}

// ----- Export -----
const busy = ref(false);
const message = ref('');
const shareable = canShareFiles();

function fileName() {
  const team = has('teamId') ? teams.find((t) => t.id === form.teamId)?.name : 'all teams';
  const slug = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const parts = ['pocklington', team, tpl.value.name, form.opposition, sizeId.value];
  return `${parts.map(slug).filter(Boolean).join('-')}.jpg`;
}

async function exportPoster(mode) {
  busy.value = true;
  message.value = '';
  try {
    const size = sizes[sizeId.value];
    const blob = await rasterise(svg.value, { width: size.w, height: size.h });
    if (mode === 'share') {
      const result = await shareOrDownload(blob, fileName(), tpl.value.name);
      message.value = result === 'downloaded' ? 'Saved to your downloads.' : '';
    } else {
      download(blob, fileName());
      message.value = 'Saved to your downloads.';
    }
  } catch (e) {
    message.value = `Sorry, that didn't work: ${e.message}`;
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <main class="tool">
    <section class="panel">
      <h1>Make a poster</h1>

      <div class="types" role="radiogroup" aria-label="Poster type">
        <button
          v-for="t in templates"
          :key="t.id"
          type="button"
          role="radio"
          :aria-checked="templateId === t.id"
          :class="['type', { on: templateId === t.id }]"
          :disabled="t.comingSoon"
          @click="templateId = t.id"
        >
          {{ t.name }}<small v-if="t.comingSoon">Coming soon</small>
        </button>
      </div>

      <form class="fields" @submit.prevent>
        <label v-if="has('teamId')" class="field">
          <span>Team</span>
          <select v-model="form.teamId" @change="onTeamChange">
            <option v-for="t in teams.filter((x) => !x.teamLevelOnly)" :key="t.id" :value="t.id">{{ t.name }}</option>
          </select>
        </label>
        <label v-if="has('league')" class="field">
          <span>League / competition</span>
          <input v-model="form.league" placeholder="e.g. Counties 1 Yorkshire" />
        </label>
        <label v-if="has('dateRange')" class="field">
          <span>Dates</span>
          <input v-model="form.dateRange" placeholder="Saturday 5th &amp; Sunday 6th December" />
        </label>
        <div v-if="has('date')" class="row">
          <label class="field">
            <span>Date</span>
            <input v-model="form.date" placeholder="28th November" />
          </label>
          <label class="field">
            <span>Venue</span>
            <input v-model="form.venue" placeholder="Percy Road" />
          </label>
        </div>
        <label v-if="has('opposition')" class="field">
          <span>Opposition</span>
          <input v-model="form.opposition" placeholder="Dinnington" />
        </label>
        <div v-if="has('homeAway')" class="row">
          <label class="field">
            <span>Home or away</span>
            <select v-model="form.homeAway">
              <option value="H">Home (H)</option>
              <option value="A">Away (A)</option>
            </select>
          </label>
          <label class="field">
            <span>Kick-off</span>
            <input v-model="form.kickOff" placeholder="3pm" />
          </label>
        </div>
        <div v-if="has('ourScore')" class="row">
          <label class="field">
            <span>Pocklington score</span>
            <input v-model="form.ourScore" inputmode="numeric" />
          </label>
          <label class="field">
            <span>Opposition score</span>
            <input v-model="form.theirScore" inputmode="numeric" />
          </label>
        </div>

        <FixturesFields v-if="has('fixtures')" :form="form" />
        <TeamSheetFields v-if="has('players')" :form="form" />

        <fieldset class="photos">
          <legend>Background photo</legend>
          <div class="thumbs">
            <button
              v-for="p in photos"
              :key="p.id"
              type="button"
              :class="['thumb', { on: !form.photo && form.photoId === p.id }]"
              :aria-label="p.label"
              @click="useLibraryPhoto(p.id)"
            >
              <img :src="p.src" alt="" />
            </button>
            <label :class="['thumb', 'upload', { on: !!form.photo }]">
              <input type="file" accept="image/*" @change="onPhoto" />
              <span>{{ form.photo ? 'Your photo' : 'Use your own' }}</span>
            </label>
          </div>
          <p class="hint">Your own photo stays on this device. Senior players only, with their agreement.</p>
        </fieldset>

        <label class="field">
          <span>Size</span>
          <select v-model="sizeId">
            <option v-for="s in Object.values(sizes)" :key="s.id" :value="s.id" :disabled="!sizeReady(s.id)">
              {{ s.label }} ({{ s.w }}×{{ s.h }}){{ sizeReady(s.id) ? '' : ' · coming soon' }}
            </option>
          </select>
        </label>

        <p v-if="templateId === 'team-sheet' && sizeId === 'square' && crowdedOnSquare(form)" class="hint">
          That's a lot of names for a square post: the type gets small on phones. Portrait or story is easier to read.
        </p>

        <button type="button" class="link" @click="resetForm">Start again</button>
      </form>
    </section>

    <section class="stage">
      <div
        ref="previewEl"
        :class="['preview', { draggable: canDrag, grab: overPlayer, dragging }]"
        :style="previewStyle"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerUp"
        @pointercancel="onPointerUp"
        @pointerleave="overPlayer = false"
        v-html="svg"
      ></div>
      <p v-if="canDrag" class="hint drag-hint">Drag the player to move them. Use the size slider to make them bigger or smaller.</p>
      <div class="actions">
        <button v-if="shareable" type="button" class="btn btn-gold" :disabled="busy" @click="exportPoster('share')">
          {{ busy ? 'Preparing…' : 'Share' }}
        </button>
        <button type="button" class="btn btn-primary" :disabled="busy" @click="exportPoster('download')">
          {{ busy ? 'Preparing…' : 'Download JPEG' }}
        </button>
      </div>
      <p class="msg" role="status">{{ message }}</p>
    </section>
  </main>
</template>

<style scoped>
.tool { max-width: 1280px; margin: 0 auto; padding: 24px 20px 64px; display: flex; flex-wrap: wrap; gap: 32px; align-items: flex-start; }
.panel { flex: 1 1 360px; min-width: 0; max-width: 520px; }
.stage { flex: 999 1 420px; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 16px; position: sticky; top: 16px; }
h1 { font-family: var(--display); font-weight: 800; font-size: 48px; text-transform: uppercase; margin: 0 0 16px; }
.types { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 20px; }
.type { min-height: 44px; padding: 6px 14px; border: 1px solid #c3c9d6; border-radius: 4px; background: #fff; color: var(--blue); font-weight: 600; display: flex; flex-direction: column; align-items: flex-start; }
.type small { font-size: 11px; font-weight: 500; color: var(--muted); }
.type.on { background: var(--blue); color: #fff; border-color: var(--blue); }
.fields { display: flex; flex-direction: column; gap: 14px; }
.row { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.photos { border: 0; padding: 0; margin: 0; }
.photos legend { font-size: 13px; font-weight: 600; color: var(--muted); margin-bottom: 6px; }
.thumbs { display: flex; flex-wrap: wrap; gap: 8px; }
.thumb { width: 96px; height: 72px; padding: 0; border: 2px solid transparent; border-radius: 4px; overflow: hidden; background: #e7eaf0; display: flex; align-items: center; justify-content: center; }
.thumb img { width: 100%; height: 100%; object-fit: cover; }
.thumb.on { border-color: var(--gold); }
.upload { cursor: pointer; font-size: 12px; font-weight: 600; text-align: center; border: 2px dashed #c3c9d6; }
.upload input { position: absolute; opacity: 0; width: 1px; height: 1px; }
.hint { font-size: 13px; color: var(--muted); margin: 6px 0 0; }
.link { align-self: flex-start; background: none; border: 0; padding: 8px 0; color: var(--muted); text-decoration: underline; }
.preview { box-shadow: 0 10px 30px rgba(1, 11, 24, 0.25); background: #010b18; }
.preview :deep(svg) { width: 100%; height: 100%; display: block; }
/* With a player to drag, touches on the preview move the player instead of scrolling the page. */
.preview.draggable { touch-action: none; user-select: none; }
.preview.grab { cursor: grab; }
.preview.dragging { cursor: grabbing; }
.drag-hint { margin: -4px 0 0; text-align: center; }
.actions { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; }
.msg { min-height: 1.4em; margin: 0; font-size: 14px; color: var(--muted); }
@media (max-width: 800px) { .stage { position: static; } }
</style>
