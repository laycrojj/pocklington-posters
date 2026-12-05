<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import PosterTool from './views/PosterTool.vue';
import BrandPage from './views/BrandPage.vue';
import { crest } from './config/brand.js';

// Tiny hash router: #/ = poster tool, #/brand = brand guidelines.
const route = ref(location.hash.replace(/^#/, '') || '/');
const onHash = () => (route.value = location.hash.replace(/^#/, '') || '/');
onMounted(() => window.addEventListener('hashchange', onHash));
onUnmounted(() => window.removeEventListener('hashchange', onHash));
const view = computed(() => (route.value.startsWith('/brand') ? BrandPage : PosterTool));
</script>

<template>
  <header class="top">
    <div class="wrap">
      <a href="#/" class="club">
        <img :src="crest.fullColour" alt="" width="34" height="40" />
        <span>Pocklington RUFC <em>Posters</em></span>
      </a>
      <nav>
        <a href="#/" :class="{ on: view === PosterTool }">Make a poster</a>
        <a href="#/brand" :class="{ on: view === BrandPage }">Brand</a>
      </nav>
    </div>
  </header>
  <component :is="view" />
</template>

<style scoped>
.top { background: var(--blue); color: #fff; }
.wrap { max-width: 1280px; margin: 0 auto; padding: 10px 20px; display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
.club { display: flex; align-items: center; gap: 10px; color: #fff; text-decoration: none; font-family: var(--headline); font-weight: 700; font-size: 20px; letter-spacing: 0.04em; text-transform: uppercase; }
.club em { font-style: normal; color: var(--gold); font-weight: 500; }
nav { display: flex; gap: 4px; }
nav a { color: #fff; text-decoration: none; padding: 12px 14px; border-radius: 4px; font-size: 15px; }
nav a.on { background: rgba(255, 255, 255, 0.12); }
</style>
