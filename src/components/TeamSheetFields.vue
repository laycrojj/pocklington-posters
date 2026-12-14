<script setup>
// Team Sheet fields: starting XV + 1–10 replacements, picked from the roster (sponsor fills in)
// or typed for guests; captain; and the featured player's cut-out PNG.
import { computed, ref, watch } from 'vue';
import { teamById } from '../config/teams.js';
import { rosterFor } from '../config/rosters.js';
import { STARTERS, MAX_REPLACEMENTS, emptyPlayer, defaultPlacement, SCALE_MIN, SCALE_MAX } from '../posters/templates/teamSheet.js';
import { cutoutAvailable, removeBackground, savedPassphrase, savePassphrase } from '../lib/cutout.js';

const props = defineProps({ form: { type: Object, required: true } });

const roster = computed(() => rosterFor(teamById(props.form.teamId)));
const listId = 'team-sheet-roster';

// A draft with fewer slots (an older version) is padded out so every row exists.
watch(
  () => props.form.players,
  (list) => {
    while (list.length < STARTERS + MAX_REPLACEMENTS) list.push(emptyPlayer());
  },
  { immediate: true },
);
const rows = computed(() => props.form.players.slice(0, STARTERS + Number(props.form.replacements || 0)));

// Picking a roster name fills in that player's sponsor. A typed name (a guest) leaves it alone.
function pickName(p, name) {
  p.name = name;
  const match = roster.value.find((r) => r.name.toLowerCase() === name.trim().toLowerCase());
  if (match) {
    p.sponsor = match.sponsor || '';
    p.sponsorShort = match.sponsorShort || '';
  }
}

function onCutout(e) {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => {
    props.form.cutout = { src: url, w: img.naturalWidth, h: img.naturalHeight };
    props.form.placement = defaultPlacement();
  };
  img.src = url;
  e.target.value = '';
}

// ----- Automatic cut-out from an ordinary photo (Cloudflare Worker) -----
const autoCutout = cutoutAvailable();
const hasPassphrase = ref(!!savedPassphrase());
const passInput = ref('');
const working = ref(false);
const cutoutError = ref('');
let pending = null; // AbortController for the request in flight

function rememberPassphrase() {
  if (!passInput.value.trim()) return;
  savePassphrase(passInput.value);
  passInput.value = '';
  hasPassphrase.value = true;
  cutoutError.value = '';
}

async function onPhotoForCutout(e) {
  const file = e.target.files && e.target.files[0];
  e.target.value = '';
  if (!file) return;
  pending?.abort();
  pending = new AbortController();
  working.value = true;
  cutoutError.value = '';
  try {
    const { blob, w, h } = await removeBackground(file, { signal: pending.signal });
    props.form.cutout = { src: URL.createObjectURL(blob), w, h };
    props.form.placement = defaultPlacement();
  } catch (err) {
    if (err.name === 'AbortError') return;
    cutoutError.value = err.message;
    if (err.code === 'passphrase') hasPassphrase.value = false;
  } finally {
    working.value = false;
  }
}

function cancelCutout() {
  pending?.abort();
  working.value = false;
}
</script>

<template>
  <fieldset class="squad">
    <legend>Squad</legend>
    <p v-if="!roster.length" class="hint">No roster for this team yet, so type the names in.</p>
    <datalist :id="listId">
      <option v-for="r in roster" :key="r.name" :value="r.name">{{ r.positions }}</option>
    </datalist>

    <label class="field reps">
      <span>Replacements</span>
      <select v-model.number="form.replacements">
        <option v-for="n in MAX_REPLACEMENTS" :key="n" :value="n">{{ n }}</option>
      </select>
    </label>

    <div class="head" aria-hidden="true"><span>No.</span><span>Name</span><span>Player sponsor</span><span>Capt.</span></div>
    <template v-for="(p, i) in rows" :key="i">
      <p v-if="i === STARTERS" class="sub">Replacements</p>
      <div class="player">
        <span class="num">{{ i + 1 }}</span>
        <input
          :value="p.name"
          :list="listId"
          :aria-label="`Player ${i + 1} name`"
          autocomplete="off"
          @input="pickName(p, $event.target.value)"
        />
        <input v-model="p.sponsor" :aria-label="`Player ${i + 1} sponsor`" placeholder="Sponsor" />
        <input
          v-if="i < STARTERS"
          type="radio"
          name="captain"
          :checked="form.captain === i"
          :aria-label="`Player ${i + 1} is captain`"
          @change="form.captain = i"
        />
        <span v-else></span>
      </div>
    </template>
    <button v-if="form.captain !== null" type="button" class="link" @click="form.captain = null">No captain shown</button>
  </fieldset>

  <fieldset class="cutout">
    <legend>Featured player</legend>
    <div v-if="autoCutout && !hasPassphrase" class="cutout-row">
      <label class="field pass">
        <span>Club passphrase (asked once, then remembered on this device)</span>
        <input v-model="passInput" type="password" autocomplete="current-password" @keydown.enter.prevent="rememberPassphrase" />
      </label>
      <button type="button" class="btn" @click="rememberPassphrase">Save</button>
    </div>
    <div class="cutout-row">
      <label v-if="autoCutout && hasPassphrase" :class="['btn', 'btn-primary', 'upload', { disabled: working }]">
        <input type="file" accept="image/*" :disabled="working" @change="onPhotoForCutout" />
        {{ working ? 'Removing the background…' : 'Take or choose a photo' }}
      </label>
      <button v-if="working" type="button" class="btn" @click="cancelCutout">Cancel</button>
      <label class="btn upload">
        <input type="file" accept="image/png,image/webp" @change="onCutout" />
        {{ autoCutout ? 'Use a ready-made cut-out PNG' : form.cutout ? 'Change cut-out' : 'Add a cut-out PNG' }}
      </label>
      <button v-if="form.cutout && !working" type="button" class="btn" @click="form.cutout = null">Remove</button>
    </div>
    <p v-if="cutoutError" class="error" role="alert">{{ cutoutError }}</p>
    <div v-if="form.cutout && form.placement" class="cutout-row size-row">
      <label class="field size">
        <span>Player size · {{ Math.round(form.placement.scale * 100) }}%</span>
        <input v-model.number="form.placement.scale" type="range" :min="SCALE_MIN" :max="SCALE_MAX" step="0.01" />
      </label>
      <button type="button" class="btn" @click="form.placement = defaultPlacement()">Reset position</button>
    </div>
    <p class="hint">
      <template v-if="autoCutout">
        A photo of one player: the background is removed automatically and the player sits bottom-right,
        behind the sponsors. Or upload a cut-out you've already made (transparent PNG).
      </template>
      <template v-else>
        A photo of one player with the background already removed (transparent PNG). It sits bottom-right,
        behind the sponsors.
      </template>
      Leave it out and that side stays as the background photo. Senior players only, with their agreement.
      <template v-if="autoCutout">
        The photo is sent to Cloudflare to remove the background and isn't kept there; the cut-out stays on
        this device.
      </template>
      <template v-else>It stays on this device.</template>
    </p>
  </fieldset>
</template>

<style scoped>
fieldset { border: 0; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 6px; }
legend { font-size: 13px; font-weight: 600; color: var(--muted); margin-bottom: 6px; }
.reps { max-width: 160px; margin-bottom: 6px; }
.head, .player { display: grid; grid-template-columns: 28px minmax(0, 1.2fr) minmax(0, 1fr) 44px; gap: 6px; align-items: center; }
.head { font-size: 12px; font-weight: 600; color: var(--muted); }
.head span:last-child { text-align: center; }
.num { font-family: var(--display); font-weight: 900; font-size: 20px; text-align: right; }
.player input:not([type='radio']) { min-height: 40px; padding: 0 8px; border: 1px solid var(--line); border-radius: 4px; font: inherit; font-size: 15px; color: var(--ink); min-width: 0; }
.player input[type='radio'] { width: 22px; height: 22px; justify-self: center; accent-color: var(--blue); }
.sub { margin: 8px 0 2px; font-size: 13px; font-weight: 600; color: var(--muted); }
.cutout-row { display: flex; gap: 8px; flex-wrap: wrap; }
.upload { cursor: pointer; position: relative; }
.upload input { position: absolute; opacity: 0; width: 1px; height: 1px; }
.size { flex: 1; min-width: 200px; }
.size input { width: 100%; accent-color: var(--blue); min-height: 32px; }
.upload.disabled { opacity: 0.6; cursor: progress; }
.pass { flex: 1; min-width: 200px; }
.pass input { min-height: 40px; padding: 0 8px; border: 1px solid var(--line); border-radius: 4px; font: inherit; }
.cutout-row { align-items: flex-end; }
.error { font-size: 13px; color: #b3261e; margin: 6px 0 0; }
.hint { font-size: 13px; color: var(--muted); margin: 6px 0 0; }
.link { align-self: flex-start; background: none; border: 0; padding: 8px 0; color: var(--muted); text-decoration: underline; }
</style>
