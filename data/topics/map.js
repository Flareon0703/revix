/**
 * REVIX GCSE topic map.
 *
 * The uploaded school document lists subjects only. This map adds full REVIX
 * lessons for a broad GCSE topic programme for every subject, split by Year 10
 * and Year 11. Content, set texts and case studies vary by exam board and
 * school, so these lessons are general REVIX study content and not an official
 * specification or a school scheme of work.
 */

import { mapRows as scienceRows } from './map-sciences.js';
import { mapRows as coreRows } from './map-core.js';
import { mapRows as humanitiesRows } from './map-humanities.js';
import { mapRows as languageRows } from './map-languages.js';
import { mapRows as artsRows } from './map-arts.js';
import { mapRows as vocationalRows } from './map-vocational.js';
import { makeTopic } from './factory.js';

import biologyContent from './content-biology.js';
import chemistryContent from './content-chemistry.js';
import physicsContent from './content-physics.js';
import combinedScienceContent from './content-combined-science.js';
import mathsContent from './content-maths.js';
import englishContent from './content-english.js';
import computerScienceContent from './content-computer-science.js';
import geographyContent from './content-geography.js';
import historyContent from './content-history.js';
import rsContent from './content-rs.js';
import sociologyContent from './content-sociology.js';
import frenchContent from './content-french.js';
import germanContent from './content-german.js';
import spanishContent from './content-spanish.js';
import artContent from './content-art.js';
import dramaContent from './content-drama.js';
import musicContent from './content-music.js';
import photographyContent from './content-photography.js';
import dtContent from './content-dt.js';
import foodContent from './content-food.js';
import imediaContent from './content-imedia.js';
import peContent from './content-pe.js';
import businessContent from './content-business.js';
import hospitalityContent from './content-hospitality.js';
import btecSportContent from './content-btec-sport.js';

const rows = [
  ...scienceRows,
  ...coreRows,
  ...humanitiesRows,
  ...languageRows,
  ...artsRows,
  ...vocationalRows,
];

const contentModules = {
  biology: biologyContent,
  chemistry: chemistryContent,
  physics: physicsContent,
  'combined-science': combinedScienceContent,
  maths: mathsContent,
  english: englishContent,
  'computer-science': computerScienceContent,
  geography: geographyContent,
  history: historyContent,
  rs: rsContent,
  sociology: sociologyContent,
  french: frenchContent,
  german: germanContent,
  spanish: spanishContent,
  art: artContent,
  drama: dramaContent,
  music: musicContent,
  photography: photographyContent,
  dt: dtContent,
  food: foodContent,
  imedia: imediaContent,
  pe: peContent,
  business: businessContent,
  hospitality: hospitalityContent,
  'btec-sport': btecSportContent,
};

const defaultTiers = {
  biology: 'GCSE Biology',
  chemistry: 'GCSE Chemistry',
  physics: 'GCSE Physics',
  'combined-science': 'GCSE Combined Science',
  maths: 'Foundation and Higher',
  english: 'GCSE English Language and Literature',
  'computer-science': 'GCSE Computer Science',
  geography: 'GCSE Geography',
  history: 'GCSE History',
  rs: 'GCSE Religious Studies',
  sociology: 'GCSE Sociology',
  french: 'GCSE French',
  german: 'GCSE German',
  spanish: 'GCSE Spanish',
  art: 'GCSE Art and Design',
  drama: 'GCSE Drama',
  music: 'GCSE Music',
  photography: 'GCSE Photography',
  dt: 'GCSE Design and Technology',
  food: 'GCSE Food Preparation and Nutrition',
  imedia: 'Cambridge National in Creative iMedia',
  pe: 'GCSE Physical Education',
  business: 'GCSE Business',
  hospitality: 'Level 1/2 Vocational Award in Hospitality and Catering',
  'btec-sport': 'BTEC Tech Award in Sport',
};

function slug(text) {
  return String(text).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'topic';
}

const contentBySubject = new Map();
for (const [subject, list] of Object.entries(contentModules)) {
  if (!Array.isArray(list)) throw new Error(`Content module for ${subject} must export an array.`);
  const byTitle = new Map();
  for (const content of list) {
    if (!content || typeof content.title !== 'string') {
      throw new Error(`A lesson in content-${subject}.js is missing its title.`);
    }
    if (byTitle.has(content.title)) {
      throw new Error(`Duplicate lesson content for ${subject}: ${content.title}`);
    }
    byTitle.set(content.title, content);
  }
  contentBySubject.set(subject, byTitle);
}

const seen = new Set();
const usedTitles = new Map();

const mcqCounters = new Map();

/**
 * Spread correct MCQ answers evenly across A-D without changing the content.
 * Each question is rotated so its correct answer lands on the next target slot
 * for its option count. Rotating by the target slot instead of a fixed offset
 * keeps answer positions balanced even when the original keys are uneven.
 */
function balanceMcqOptions(topic) {
  const questions = [
    ...topic.sections.flatMap((section) => section.blocks
      .filter((block) => block.type === 'check')
      .map((block) => block.question)),
    ...topic.skillsCheck,
    ...topic.exam,
  ];
  for (const q of questions) {
    if (q.type !== 'mcq' || !Array.isArray(q.options) || q.options.length < 3) continue;
    // Rotating options would break meta-options such as “All of the above”.
    if (q.options.some((opt) => /\bof the above\b/i.test(String(opt)))) continue;
    const len = q.options.length;
    if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= len) continue;
    const next = mcqCounters.get(len) ?? 0;
    mcqCounters.set(len, next + 1);
    const target = next % len;
    const shift = (target - q.answer + len) % len;
    if (!shift) continue;
    q.options = [...q.options.slice(len - shift), ...q.options.slice(0, len - shift)];
    q.answer = target;
  }
}

export const topicMap = rows.map(([subject, year, title, summary, objectives], index) => {
  let id = `map-${subject}-${slug(title)}`;
  if (seen.has(id)) id = `${id}-${index + 1}`;
  seen.add(id);

  const content = contentBySubject.get(subject)?.get(title);
  if (!content) {
    throw new Error(`Missing lesson content for map topic "${title}" (${subject}).`);
  }
  if (!usedTitles.has(subject)) usedTitles.set(subject, new Set());
  usedTitles.get(subject).add(title);

  const topic = makeTopic({
    id,
    subject,
    title,
    subtitle: summary,
    year: year === 11 ? 11 : 10,
    tier: content.tier ?? defaultTiers[subject] ?? 'GCSE',
    minutes: content.minutes,
    difficulty: content.difficulty ?? 2,
    objectives,
    prerequisites: content.prerequisites ?? [],
    keyTerms: content.keyTerms,
    keyFacts: content.keyFacts,
    misconceptions: content.misconceptions,
    summary: content.summary,
    sections: content.sections,
    flashcards: content.flashcards,
    skillsCheck: content.skillsCheck,
    exam: content.exam,
  });

  balanceMcqOptions(topic);

  return {
    ...topic,
    source: 'revix-map',
  };
});

for (const [subject, byTitle] of contentBySubject) {
  for (const title of byTitle.keys()) {
    if (!usedTitles.get(subject)?.has(title)) {
      throw new Error(`Lesson content for "${title}" (${subject}) has no matching map row.`);
    }
  }
}
