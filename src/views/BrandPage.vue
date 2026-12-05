<script setup>
// First cut of the brand page, driven by the same config as the posters.
// The full approved design (usage rules, typography specimens, AI prompt pack,
// brand pack download) is ported in the next step.
import { colours, crest, club } from '../config/brand.js';

const swatches = [colours.blue, colours.gold, colours.white];
const logos = [
  { label: 'Full colour', src: crest.fullColour, bg: '#f2f4f8' },
  { label: 'White', src: crest.white, bg: '#1c2230' },
  { label: 'Black', src: crest.black, bg: '#ffffff' },
];
const copy = (text) => navigator.clipboard?.writeText(text);
</script>

<template>
  <main class="brand">
    <h1>{{ club.name }} brand</h1>
    <h2>Crest</h2>
    <div class="grid">
      <figure v-for="l in logos" :key="l.label">
        <div class="logo" :style="{ background: l.bg }"><img :src="l.src" :alt="`${l.label} crest`" /></div>
        <figcaption>
          {{ l.label }} <a :href="l.src" download>SVG</a>
        </figcaption>
      </figure>
    </div>
    <h2>Colours</h2>
    <div class="grid">
      <div v-for="c in swatches" :key="c.name" class="swatch">
        <div class="chip" :style="{ background: c.hex }"></div>
        <strong>{{ c.name }}</strong>
        <button type="button" @click="copy(c.hex)">HEX {{ c.hex }}</button>
        <button type="button" @click="copy(c.rgb)">RGB {{ c.rgb }}</button>
        <button type="button" @click="copy(c.cmyk)">CMYK {{ c.cmyk }}</button>
      </div>
    </div>
  </main>
</template>

<style scoped>
.brand { max-width: 1200px; margin: 0 auto; padding: 32px 20px 64px; }
h1 { font-family: var(--display); font-weight: 800; font-size: 56px; text-transform: uppercase; margin: 0 0 24px; }
h2 { font-family: var(--headline); text-transform: uppercase; margin: 32px 0 12px; }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(260px, 100%), 1fr)); gap: 16px; }
figure { margin: 0; background: #fff; border: 1px solid var(--line); border-radius: 6px; overflow: hidden; }
.logo { height: 200px; display: flex; align-items: center; justify-content: center; }
.logo img { height: 160px; }
figcaption { padding: 12px 16px; display: flex; justify-content: space-between; font-weight: 600; }
.swatch { background: #fff; border: 1px solid var(--line); border-radius: 6px; padding: 12px; display: flex; flex-direction: column; gap: 4px; }
.chip { height: 120px; border-radius: 4px; border: 1px solid var(--line); margin-bottom: 8px; }
.swatch button { min-height: 40px; text-align: left; background: none; border: 0; padding: 0 4px; font-family: ui-monospace, monospace; }
</style>
