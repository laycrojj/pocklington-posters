// Poster registry. Templates are added here as they're built.
import { finalScore } from './templates/finalScore.js';
import { matchDay } from './templates/matchDay.js';
import { teamSheet } from './templates/teamSheet.js';
import { weekendFixtures } from './templates/weekendFixtures.js';
import { sizes } from './sizes.js';
import { teamById } from '../config/teams.js';
import { photos } from '../config/brand.js';

export const templates = [
  finalScore,
  matchDay,
  teamSheet,
  weekendFixtures,
];

export const templateById = (id) => templates.find((t) => t.id === id && !t.comingSoon) || finalScore;

// data.photo (an uploaded photo) wins over data.photoId (library photo).
export function renderPoster(templateId, data, sizeId = 'portrait') {
  const tpl = templateById(templateId);
  // A size the template has no approved layout for falls back to portrait.
  const size = (tpl.sizes.includes(sizeId) && sizes[sizeId]) || sizes.portrait;
  const team = teamById(data.teamId);
  const photo = data.photo || photos.find((p) => p.id === data.photoId) || photos[0];
  return tpl.render(data, size, { team, photo });
}
