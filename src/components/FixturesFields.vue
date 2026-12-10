<script setup>
// Weekend Fixtures rows: 1–10 fixtures, each pre-filled from its team's defaults, reorderable.
import { teams, teamById } from '../config/teams.js';
import { newFixture, MAX_FIXTURES } from '../posters/templates/weekendFixtures.js';

const props = defineProps({ form: { type: Object, required: true } });

// Picking a different team refills that row's defaults (day, kick-off; the Minis & Juniors line).
// Opposition and H/A carry over between senior teams, but not into or out of that block line.
function changeTeam(f, teamId) {
  const wasBlock = teamById(f.teamId).teamLevelOnly;
  const fresh = newFixture(teamId);
  const keep = !wasBlock && !teamById(teamId).teamLevelOnly;
  Object.assign(f, fresh, keep ? { opposition: f.opposition, homeAway: f.homeAway } : {});
}

function add() {
  const used = new Set(props.form.fixtures.map((f) => f.teamId));
  const next = teams.find((t) => !used.has(t.id)) || teams[0];
  props.form.fixtures.push(newFixture(next.id));
}

function move(i, by) {
  const list = props.form.fixtures;
  const [f] = list.splice(i, 1);
  list.splice(i + by, 0, f);
}
</script>

<template>
  <fieldset class="fixtures">
    <legend>Fixtures ({{ form.fixtures.length }} of {{ MAX_FIXTURES }})</legend>
    <ol>
      <li v-for="(f, i) in form.fixtures" :key="i" class="fixture">
        <div class="top">
          <label class="field team">
            <span>Team</span>
            <select :value="f.teamId" @change="changeTeam(f, $event.target.value)">
              <option v-for="t in teams" :key="t.id" :value="t.id">{{ t.name }}</option>
            </select>
          </label>
          <div class="tools">
            <button type="button" :disabled="i === 0" :aria-label="`Move fixture ${i + 1} up`" @click="move(i, -1)">↑</button>
            <button type="button" :disabled="i === form.fixtures.length - 1" :aria-label="`Move fixture ${i + 1} down`" @click="move(i, 1)">↓</button>
            <button type="button" :disabled="form.fixtures.length === 1" :aria-label="`Remove fixture ${i + 1}`" @click="form.fixtures.splice(i, 1)">✕</button>
          </div>
        </div>
        <label class="field">
          <span>Opposition</span>
          <input v-model="f.opposition" placeholder="Dinnington" />
        </label>
        <div class="grid">
          <label class="field">
            <span>H / A</span>
            <select v-model="f.homeAway">
              <option value="H">Home</option>
              <option value="A">Away</option>
            </select>
          </label>
          <label class="field">
            <span>Day</span>
            <select v-model="f.day">
              <option>Sat</option>
              <option>Sun</option>
            </select>
          </label>
          <label class="field">
            <span>Kick-off</span>
            <input v-model="f.kickOff" placeholder="2.15pm" />
          </label>
        </div>
      </li>
    </ol>
    <button v-if="form.fixtures.length < MAX_FIXTURES" type="button" class="btn" @click="add">Add a fixture</button>
    <p class="hint">Rows get a little tighter from 8 fixtures. Minis &amp; Juniors is one team-level row.</p>
  </fieldset>
</template>

<style scoped>
.fixtures { border: 0; padding: 0; margin: 0; }
legend { font-size: 13px; font-weight: 600; color: var(--muted); margin-bottom: 6px; }
ol { list-style: none; margin: 0 0 10px; padding: 0; display: flex; flex-direction: column; gap: 10px; }
.fixture { border: 1px solid var(--line); border-radius: 4px; background: #fff; padding: 10px; display: flex; flex-direction: column; gap: 8px; }
.top { display: flex; gap: 8px; align-items: flex-end; }
.team { flex: 1; min-width: 0; }
.tools { display: flex; gap: 4px; }
.tools button { min-width: 44px; min-height: 44px; border: 1px solid var(--line); border-radius: 4px; background: #fff; color: var(--blue); }
.tools button:disabled { opacity: 0.35; }
.grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.hint { font-size: 13px; color: var(--muted); margin: 6px 0 0; }
</style>
