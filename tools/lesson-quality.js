/**
 * Shared assessment-quality rules for REVIX lessons.
 * Used by the per-subject content checker and the curriculum tests.
 */

/** Single words or short phrases that are too broad to award a written mark alone. */
export const WEAK_ACCEPTS = new Set([
  'and', 'or', 'but', 'also', 'because', 'so', 'then', 'when', 'while',
  'time', 'war', 'context', 'effect', 'form', 'reason', 'work', 'people', 'used', 'use',
  'during', 'between', 'on', 'has', 'will', 'there was', 'there is', 'there are',
  'something', 'thing', 'good', 'bad', 'overall', 'judgement',
  // Linkers, sequencing words and generic task words are not evidence of an idea.
  'first', 'second', 'third', 'next', 'finally', 'both', 'add', 'adds',
  'show', 'shows', 'however', 'different', 'other', 'another',
  'suggests', 'reveals', 'creates', 'emphasises', 'emphasizes', 'highlights',
  'evidence', 'example', 'point', 'reason', 'quotation', 'quote',
  // Common function words in French, German and Spanish answers.
  'et', 'es', 'ir', 'da', 'wo', 'und', 'de', 'le', 'la', 'les', 'un', 'une', 'des',
  'der', 'die', 'das', 'ist', 'ein', 'eine', 'y', 'o', 'que', 'el', 'en', 'hi', 'must not',
]);

export function normalisePrompt(text) {
  return String(text ?? '').toLowerCase().replace(/\s+/g, ' ').trim();
}

export function isWeakAccept(value) {
  return WEAK_ACCEPTS.has(String(value ?? '').toLowerCase().replace(/\s+/g, ' ').trim());
}

export function pointMarkTotal(q) {
  if (!q?.points?.length) return q?.marks ?? 0;
  return q.points.reduce((sum, point) => sum + (point.marks ?? 1), 0);
}

export function topicQuestions(topic) {
  const inline = topic.sections.flatMap((section) => section.blocks
    .filter((block) => block.type === 'check')
    .map((block) => ({ q: block.question, where: `${section.id} check` })));
  return [
    ...inline,
    ...topic.skillsCheck.map((q) => ({ q, where: 'Skills Check' })),
    ...topic.exam.map((q) => ({ q, where: 'exam' })),
  ];
}

/** Returns each repeated prompt in a topic with the two locations. */
export function duplicatePrompts(topic) {
  const seen = new Map();
  const out = [];
  for (const { q, where } of topicQuestions(topic)) {
    const key = normalisePrompt(q.prompt);
    if (!key) continue;
    if (seen.has(key)) {
      out.push({ prompt: q.prompt, first: seen.get(key), second: `${where} (${q.id ?? 'inline'})` });
    } else {
      seen.set(key, `${where} (${q.id ?? 'inline'})`);
    }
  }
  return out;
}

/** Weak accepted phrases in a written question. */
export function weakAcceptFindings(q) {
  if (!['short', 'extended'].includes(q?.type ?? 'short')) return [];
  const out = [];
  for (const point of q.points ?? []) {
    const weak = (point.accept ?? []).filter(isWeakAccept);
    if (weak.length) out.push({ point: point.text, weak });
  }
  return out;
}

export function mcqQuestions(topics) {
  return topics.flatMap((topic) => topicQuestions(topic)
    .map(({ q }) => q)
    .filter((q) => q.type === 'mcq'));
}

export function mcqAnswerCounts(topics) {
  const counts = [0, 0, 0, 0];
  for (const q of mcqQuestions(topics)) {
    if (Number.isInteger(q.answer) && q.answer >= 0 && q.answer < counts.length) counts[q.answer] += 1;
  }
  return counts;
}
