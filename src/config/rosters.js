// Senior rosters: public club information (names and player sponsors are on the club website).
// Edit src/data/rosters.csv and push; the site redeploys with the new lists.
//
// Columns: team, first_name, last_name, positions, squad_number, player_sponsor, player_sponsor_short
// - team: a team id from teams.js (e.g. 1st-xv) or a section shared by several teams
//   (mens, womens, vets). Men's players listed under "mens" show for the 1st XV, Panthers and Pilgrims.
// - player_sponsor_short is used on the poster when the full sponsor name won't fit.
// Senior players only: never add minis or juniors.
import csv from '../data/rosters.csv?raw';

// Minimal CSV parser: commas, "quoted, fields" and "" escapes. Blank lines are skipped.
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.some((f) => f.trim())) rows.push(row);
      row = [];
    } else field += c;
  }
  row.push(field);
  if (row.some((f) => f.trim())) rows.push(row);
  if (!rows.length) return [];
  const header = rows[0].map((h) => h.trim());
  return rows.slice(1).map((r) => Object.fromEntries(header.map((h, i) => [h, (r[i] ?? '').trim()])));
}

export const players = parseCsv(csv).map((r) => ({
  team: r.team,
  name: `${r.first_name} ${r.last_name}`.trim(),
  positions: r.positions,
  squadNumber: r.squad_number,
  sponsor: r.player_sponsor,
  sponsorShort: r.player_sponsor_short,
}));

// The pick-list for a team: its own players plus its section's, sorted by surname.
export function rosterFor(team) {
  if (!team || team.teamLevelOnly) return [];
  return players
    .filter((p) => p.team === team.id || p.team === team.section)
    .sort((a, b) => a.name.split(' ').slice(-1)[0].localeCompare(b.name.split(' ').slice(-1)[0]));
}
