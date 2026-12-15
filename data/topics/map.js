/**
 * REVIX GCSE topic map.
 *
 * The uploaded school document lists subjects only. This map adds a broad
 * GCSE topic outline for every subject, split by Year 10 and Year 11. Map
 * topics are outlines with objectives. They are not full lessons and not
 * exam-board-specific specifications.
 */

import { mapRows as scienceRows } from './map-sciences.js';
import { mapRows as coreRows } from './map-core.js';
import { mapRows as humanitiesRows } from './map-humanities.js';
import { mapRows as languageRows } from './map-languages.js';
import { mapRows as artsRows } from './map-arts.js';
import { mapRows as vocationalRows } from './map-vocational.js';

const rows = [
  ...scienceRows,
  ...coreRows,
  ...humanitiesRows,
  ...languageRows,
  ...artsRows,
  ...vocationalRows,
];

function slug(text) {
  return String(text).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'topic';
}

const seen = new Set();

export const topicMap = rows.map(([subject, year, title, summary, objectives], index) => {
  let id = `map-${subject}-${slug(title)}`;
  if (seen.has(id)) id = `${id}-${index + 1}`;
  seen.add(id);
  return {
    id,
    subject,
    title,
    subtitle: summary,
    year: year === 11 ? 11 : 10,
    minutes: 20,
    difficulty: 2,
    objectives: (objectives ?? []).map((text, i) => ({ id: `o${i + 1}`, text })),
    prerequisites: [],
    keyTerms: [],
    keyFacts: [],
    misconceptions: [],
    summary: [],
    sections: [],
    flashcards: [],
    skillsCheck: [],
    exam: [],
    outline: true,
    source: 'revix-map',
  };
});
