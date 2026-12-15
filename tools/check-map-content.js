/**
 * Validate one subject's topic-map lesson content file against its map rows.
 *
 * Usage:
 *   bun tools/check-map-content.js map-sciences.js content-biology.js biology
 */
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { makeTopic } from '../data/topics/factory.js';
import { markQuestion } from '../src/engines/marking.js';
import { duplicatePrompts, weakAcceptFindings, pointMarkTotal } from './lesson-quality.js';

const [rowsArg, contentArg, subject] = process.argv.slice(2);
if (!rowsArg || !contentArg || !subject) {
  console.error('Usage: bun tools/check-map-content.js <map-rows-file> <content-file> <subjectId>');
  process.exit(2);
}

const here = resolve(import.meta.dir, '..');
const rowsMod = await import(pathToFileURL(resolve(here, 'data/topics', rowsArg)).href);
const contentMod = await import(pathToFileURL(resolve(here, 'data/topics', contentArg)).href);
const rows = rowsMod.mapRows.filter(([s]) => s === subject);
const content = contentMod.default ?? [];
const errors = [];
const fail = (topic, message) => errors.push(`${topic}: ${message}`);

const byTitle = new Map();
for (const def of content) {
  if (!def?.title) {
    fail('(content)', 'entry is missing a title');
    continue;
  }
  if (byTitle.has(def.title)) fail(def.title, 'duplicate content entry');
  byTitle.set(def.title, def);
}

const titles = rows.map(([, , title]) => title);
for (const title of titles) {
  if (!byTitle.has(title)) fail(title, 'missing content');
}
for (const title of byTitle.keys()) {
  if (!titles.includes(title)) fail(title, 'content title does not match a map row');
}

const checkQuestion = (topicLabel, q) => {
  if (!q || typeof q !== 'object') return fail(topicLabel, 'question is not an object');
  const type = q.type ?? 'short';
  if (!q.prompt || String(q.prompt).trim().length < 9) fail(topicLabel, `question ${q.id ?? ''} has no clear prompt`);
  if (!q.explain) fail(topicLabel, `question ${q.id ?? ''} is missing explain`);
  if (type === 'mcq') {
    if (!Array.isArray(q.options) || q.options.length < 3) fail(topicLabel, `question ${q.id ?? ''} needs at least 3 options`);
    if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= (q.options?.length ?? 0)) {
      fail(topicLabel, `question ${q.id ?? ''} has an invalid mcq answer`);
    }
  } else if (type === 'gap') {
    if (!Array.isArray(q.accepts) || !q.accepts.length) fail(topicLabel, `question ${q.id ?? ''} needs accepts`);
  } else if (type === 'numeric') {
    if (typeof q.answer !== 'number' || !Number.isFinite(q.answer)) fail(topicLabel, `question ${q.id ?? ''} needs a numeric answer`);
  } else if (type === 'algebra') {
    if (typeof q.answer !== 'string') fail(topicLabel, `question ${q.id ?? ''} needs an algebra answer string`);
  } else {
    if (!Array.isArray(q.points) || !q.points.length) fail(topicLabel, `question ${q.id ?? ''} needs marking points`);
    for (const point of q.points ?? []) {
      if (!point.text || point.text.length < 3) fail(topicLabel, `question ${q.id ?? ''} has an empty marking point`);
      const hasMatcher = (point.accept?.length ?? 0) > 0 || point.pattern || point.groups?.length;
      if (!hasMatcher) fail(topicLabel, `question ${q.id ?? ''} point "${point.text}" has no accept list or pattern`);
    }
    if (!q.model) fail(topicLabel, `question ${q.id ?? ''} needs a model answer`);
    if (q.model) {
      const result = markQuestion(q, q.model);
      if (result.awarded !== result.max) {
        fail(topicLabel, `question ${q.id ?? ''} model answer scores ${result.awarded}/${result.max}`);
      }
    }
    if ((q.type === 'short' || q.type === 'extended') && q.marks !== pointMarkTotal(q)) {
      fail(topicLabel, `question ${q.id ?? ''} marks ${q.marks} do not match marking points ${pointMarkTotal(q)}`);
    }
    for (const finding of weakAcceptFindings(q)) {
      fail(topicLabel, `question ${q.id ?? ''} point "${finding.point}" has weak accepts: ${finding.weak.join(', ')}`);
    }
  }
};

for (const [rowSubject, year, title, summary, objectives] of rows) {
  const def = byTitle.get(title);
  if (!def) continue;
  const id = `check-${rowSubject}-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  const count = (name, min) => {
    if (!Array.isArray(def[name]) || def[name].length < min) {
      fail(title, `${name} must have at least ${min} items`);
    }
  };
  count('keyTerms', 4);
  count('keyFacts', 4);
  count('misconceptions', 3);
  count('summary', 4);
  count('flashcards', 5);
  count('skillsCheck', 5);
  count('exam', 3);
  if (!Array.isArray(def.sections) || def.sections.length < 4) {
    fail(title, 'sections must have at least 4 entries');
    continue;
  }
  if (!(def.minutes >= 20)) fail(title, 'minutes must be at least 20');
  for (const [i, term] of (def.keyTerms ?? []).entries()) {
    if (!Array.isArray(term) || term.length !== 2 || !term[0] || !term[1]) fail(title, `keyTerms[${i}] must be [term, meaning]`);
  }
  for (const [i, card] of (def.flashcards ?? []).entries()) {
    if (!Array.isArray(card) || card.length < 2 || !card[0] || !card[1]) fail(title, `flashcards[${i}] must be [front, back, tag?]`);
  }

  const usedObjectives = new Set();
  const topic = makeTopic({
    id,
    subject: rowSubject,
    title,
    subtitle: summary,
    year: year === 11 ? 11 : 10,
    minutes: def.minutes,
    objectives,
    keyTerms: def.keyTerms,
    keyFacts: def.keyFacts,
    misconceptions: def.misconceptions,
    summary: def.summary,
    sections: def.sections,
    flashcards: def.flashcards,
    skillsCheck: def.skillsCheck,
    exam: def.exam,
  });

  const allowedBlocks = new Set(['text', 'terms', 'formula', 'list', 'callout', 'poem', 'steps', 'diagram', 'check', 'try', 'sort']);
  topic.sections.forEach((section, index) => {
    const secName = `${title} section ${index + 1}`;
    if (!section.title || section.title.length < 3) fail(secName, 'needs a title');
    const blocks = section.blocks ?? [];
    if (!blocks.some((b) => b.type === 'text' && String(b.html ?? '').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length >= 45)) {
      fail(secName, 'needs substantial teaching text (at least 45 words)');
    }
    const nonText = blocks.filter((b) => !['text', 'check'].includes(b.type)).length;
    if (nonText < 1) fail(secName, 'needs at least one teaching block besides text (list, terms, formula, callout or steps)');
    if (!blocks.some((b) => b.type === 'check')) fail(secName, 'needs an inline check question');
    for (const block of blocks) {
      if (!allowedBlocks.has(block.type)) fail(secName, `unknown block type ${block.type}`);
      if (block.type === 'check') checkQuestion(`${title} ${section.title}`, block.question);
      if (block.type === 'steps') {
        if (!Array.isArray(block.steps) || block.steps.length < 2) fail(secName, 'steps block needs at least 2 steps');
        if (!block.answer) fail(secName, 'steps block needs an answer');
      }
      if (block.type === 'formula' && (!block.label || !block.body)) fail(secName, 'formula block needs label and body');
      if (block.type === 'callout' && (!block.title || !block.html)) fail(secName, 'callout block needs title and html');
    }
  });

  const sectionIds = new Set(topic.sections.map((s) => s.id));
  const objectiveIds = new Set(topic.objectives.map((o) => o.id));
  for (const q of [...topic.skillsCheck, ...topic.exam]) {
    if (!q.section) fail(title, `question ${q.id} is missing section link`);
    else if (!sectionIds.has(q.section)) fail(title, `question ${q.id} has unknown section ${q.section}`);
    if (!q.objectives?.length) fail(title, `question ${q.id} is missing objective link`);
    for (const objective of q.objectives ?? []) {
      if (!objectiveIds.has(objective)) fail(title, `question ${q.id} has unknown objective ${objective}`);
      usedObjectives.add(objective);
    }
    checkQuestion(title, q);
  }
  for (const q of topic.exam) {
    if (!q.command) fail(title, `exam question ${q.id} needs a command word`);
  }
  for (const o of topic.objectives) {
    if (!usedObjectives.has(o.id)) fail(title, `objective ${o.id} is not assessed in skillsCheck or exam`);
  }
  for (const exam of topic.exam) {
    if (!exam.guide) fail(title, `exam question ${exam.id} needs a guide`);
  }
  for (const dup of duplicatePrompts(topic)) {
    fail(title, `repeated question prompt (${dup.first} and ${dup.second}): ${dup.prompt.slice(0, 90)}`);
  }
  for (const q of topic.skillsCheck) {
    if (!['mcq', 'gap', 'numeric', 'algebra', 'short', 'extended'].includes(q.type)) fail(title, `unknown question type ${q.type}`);
  }
  const hasMcq = topic.skillsCheck.some((q) => q.type === 'mcq');
  const hasRecall = topic.skillsCheck.some((q) => q.type === 'gap' || q.type === 'numeric');
  const hasWritten = topic.skillsCheck.some((q) => q.type === 'short' || q.type === 'extended');
  if (!hasMcq) fail(title, 'skillsCheck needs at least one mcq');
  if (!hasRecall) fail(title, 'skillsCheck needs at least one gap or numeric question');
  if (!hasWritten) fail(title, 'skillsCheck needs at least one short or extended question');
  if (!topic.exam.some((q) => q.type === 'short' || q.type === 'extended')) fail(title, 'exam needs at least one written question');
}

if (errors.length) {
  console.error(`FAIL ${subject} (${errors.length} issue${errors.length === 1 ? '' : 's'})`);
  for (const message of errors.slice(0, 80)) console.error(`  - ${message}`);
  if (errors.length > 80) console.error(`  ... ${errors.length - 80} more`);
  process.exit(1);
}
console.log(`OK ${subject}: ${rows.length} lessons validated.`);
