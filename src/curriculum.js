/**
 * Curriculum access layer.
 *
 * School-provided subject offer + a clearly labelled core topic library.
 * Imported topics are stored per learner and shown as outlines until their
 * lesson content is added.
 */

import { SUBJECTS, subjectMeta, SCHOOL_SOURCE } from '../data/subjects.js';
import { TOPICS } from '../data/topics/index.js';

export { SUBJECTS, SCHOOL_SOURCE };

export const SUBJECT_BY_ID = new Map(SUBJECTS.map((s) => [s.id, s]));

export function decorate(topic) {
  const subject = subjectMeta(topic.subject);
  return {
    ...topic,
    subjectName: subject.name,
    subjectCode: subject.code,
    subjectTone: subject.tone,
    sections: topic.sections ?? [],
    skillsCheck: topic.skillsCheck ?? [],
    exam: topic.exam ?? [],
    flashcards: topic.flashcards ?? [],
    objectives: topic.objectives ?? [],
    outline: Boolean(topic.outline),
  };
}

export const LIBRARY_TOPICS = TOPICS.map(decorate);

export function libraryTopicsFor(subjectId) {
  return LIBRARY_TOPICS.filter((t) => t.subject === subjectId);
}

export function allTopics(state) {
  const custom = (state?.customTopics ?? []).map((t) => decorate({ ...t, outline: true }));
  return [...LIBRARY_TOPICS, ...custom];
}

export function topicById(id, state) {
  return allTopics(state).find((t) => t.id === id) ?? null;
}

export function topicsForSubject(subjectId, state) {
  return allTopics(state).filter((t) => t.subject === subjectId);
}

export function subjectById(id) {
  return SUBJECT_BY_ID.get(id) ?? subjectMeta(id);
}

export function subjectTopicsCount(subjectId, state) {
  return topicsForSubject(subjectId, state).length;
}

export function yearsLabel(subject) {
  const years = subject?.years ?? [];
  if (years.length === 2) return 'Years 10 and 11';
  if (years.length === 1) return `Year ${years[0]}`;
  return 'Key Stage 4';
}

export function searchTopics(query, state) {
  const q = String(query ?? '').trim().toLowerCase();
  if (!q) return [];
  const all = allTopics(state);
  return all
    .map((t) => {
      const haystack = `${t.title} ${t.subtitle ?? ''} ${t.subjectName} ${(t.objectives ?? []).map((o) => o.text).join(' ')}`.toLowerCase();
      if (!haystack.includes(q)) return null;
      const titleHit = t.title.toLowerCase().includes(q);
      return { topic: t, score: titleHit ? 2 : 1 };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map((x) => x.topic);
}

/**
 * Import rows in the form:
 *   subject,topic,objective 1; objective 2
 * A header row is optional. Unknown subjects fall back to a free-text subject.
 */
export function parseCurriculumCsv(text) {
  const rows = String(text ?? '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const out = [];
  const errors = [];
  rows.forEach((row, index) => {
    if (index === 0 && /^subject\s*,/i.test(row)) return;
    const parts = row.split(',');
    if (parts.length < 2) {
      errors.push({ row: index + 1, message: 'Needs at least a subject and a topic.' });
      return;
    }
    const subjectRaw = parts[0].trim();
    const title = parts[1].trim();
    const objectives = parts.slice(2).join(',').split(';').map((s) => s.trim()).filter(Boolean);
    if (!subjectRaw || !title) {
      errors.push({ row: index + 1, message: 'Subject and topic cannot be empty.' });
      return;
    }
    const subject = SUBJECTS.find((s) => s.name.toLowerCase() === subjectRaw.toLowerCase() || s.id === subjectRaw.toLowerCase());
    out.push({
      subject: subject?.id ?? slug(subjectRaw),
      subjectLabel: subject?.name ?? subjectRaw,
      title,
      objectives,
    });
  });
  return { rows: out, errors };
}

export function slug(text) {
  return String(text).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'imported';
}

export function makeCustomTopic({ subject, subjectLabel, title, objectives }, index = 0) {
  const meta = subjectById(subject);
  return {
    id: `custom-${subject}-${slug(title)}-${Date.now().toString(36)}-${index}`,
    subject,
    title,
    subtitle: objectives?.[0] ?? `Imported from your school curriculum${subjectLabel ? ` · ${subjectLabel}` : ''}`,
    year: 10,
    minutes: 20,
    difficulty: 2,
    objectives: (objectives ?? []).map((text, i) => ({ id: `co${i + 1}`, text })),
    keyTerms: [],
    keyFacts: [],
    misconceptions: [],
    summary: [],
    sections: [],
    flashcards: [],
    skillsCheck: [],
    exam: [],
    outline: true,
    source: 'import',
    subjectName: meta.name,
  };
}
