/**
 * Compact topic builder for the REVIX core library.
 *
 * It expands short-form definitions into the same object shape as the
 * hand-written topics. It adds stable IDs, maps section/objective numbers and
 * normalises marking points, so the integrity tests can check every topic.
 *
 * Definition fields:
 *   id, subject, title, subtitle, year, tier, minutes, difficulty
 *   objectives: [string]
 *   keyTerms: [[term, meaning]]
 *   keyFacts, misconceptions, summary: [string]
 *   sections: [{ title, minutes?, text?, list?, terms?, formula?, callout?,
 *                steps?, check? }]
 *   flashcards: [[front, back, tag?]]
 *   skillsCheck: [{ type, prompt, section, objective?, marks?, ...fields }]
 *   exam: [{ type, command?, prompt, marks?, section, objective?, ...fields }]
 *
 * A short/extended question uses `points`:
 *   points: [[text, accept1, accept2, marks?], { text, marks?, accept?, ... }]
 * A callout is { tone, title, html }. A check is one question object or an array.
 * `section` is a 1-based section number. `objective` is a number or number array.
 */

function normalisePoints(points) {
  return (points ?? []).map((point, index) => {
    if (Array.isArray(point)) {
      const [text, ...accepts] = point;
      return {
        id: `p${index + 1}`,
        text,
        marks: 1,
        accept: accepts.flatMap((a) => (Array.isArray(a) ? a : [a])).filter(Boolean),
      };
    }
    const accept = point.accept == null ? undefined : (Array.isArray(point.accept) ? point.accept : [point.accept]);
    return { id: `p${index + 1}`, marks: 1, ...point, accept };
  });
}

function buildQuestion(def, id, { includeLinks = false, command = false } = {}) {
  const {
    section = 1, objective, command: givenCommand, ...rest
  } = def;
  const type = rest.type ?? 'short';
  const question = { id, ...rest, type };

  if (command) question.command = givenCommand ?? 'Explain';
  if (question.marks == null) question.marks = 1;

  if (type === 'short' || type === 'extended') {
    question.points = normalisePoints(rest.points);
    // Marks always follow the marking points, so the declared total cannot drift.
    question.marks = question.points.reduce((sum, point) => sum + (point.marks ?? 1), 0);
  }
  if (type === 'gap') {
    const accepts = rest.accepts ?? (rest.answer != null ? [rest.answer] : []);
    question.accepts = Array.isArray(accepts) ? accepts : [accepts];
  }
  if (includeLinks) {
    question.section = `s${section}`;
    question.objectives = (Array.isArray(objective) ? objective : [objective ?? 1]).map((n) => `o${n}`);
  }
  return question;
}

function buildSection(def, index, topicId) {
  const blocks = [];
  if (def.text) blocks.push({ type: 'text', html: def.text });
  if (def.terms?.length) {
    blocks.push({ type: 'terms', items: def.terms.map(([term, meaning]) => ({ term, meaning })) });
  }
  if (def.formula) blocks.push({ type: 'formula', ...def.formula });
  if (def.list?.length) blocks.push({ type: 'list', items: def.list });
  if (def.callout) blocks.push({ type: 'callout', ...def.callout });
  if (def.steps) {
    blocks.push({
      type: 'steps',
      ...def.steps,
      steps: def.steps.steps.map(([doing, why]) => ({ do: doing, why })),
    });
  }
  if (def.extra?.length) blocks.push(...def.extra);
  if (def.check) {
    const checks = Array.isArray(def.check) ? def.check : [def.check];
    checks.forEach((check, checkIndex) => {
      const suffix = checks.length > 1 ? `-${checkIndex + 1}` : '';
      blocks.push({ type: 'check', question: buildQuestion(check, `${topicId}-c${index + 1}${suffix}`) });
    });
  }
  return {
    id: `s${index + 1}`,
    title: def.title,
    minutes: def.minutes ?? null,
    blocks,
  };
}

export function makeTopic(def) {
  const sections = def.sections.map((section, index) => buildSection(section, index, def.id));
  const totalMinutes = def.minutes ?? sections.reduce((sum, section) => sum + (section.minutes ?? 7), 0);
  for (const section of sections) {
    if (section.minutes == null) section.minutes = Math.max(3, Math.round(totalMinutes / sections.length));
  }

  return {
    id: def.id,
    subject: def.subject,
    title: def.title,
    subtitle: def.subtitle,
    year: def.year ?? 10,
    tier: def.tier ?? 'GCSE',
    minutes: totalMinutes,
    difficulty: def.difficulty ?? 2,
    objectives: (def.objectives ?? []).map((text, index) => ({ id: `o${index + 1}`, text })),
    prerequisites: def.prerequisites ?? [],
    keyTerms: (def.keyTerms ?? []).map(([term, meaning]) => ({ term, meaning })),
    keyFacts: def.keyFacts ?? [],
    misconceptions: def.misconceptions ?? [],
    summary: def.summary ?? [],
    sections,
    flashcards: (def.flashcards ?? []).map(([front, back, tag], index) => ({
      id: `${def.id}-f${index + 1}`,
      front,
      back,
      tag: tag ?? 'Key idea',
    })),
    skillsCheck: (def.skillsCheck ?? []).map((question, index) => buildQuestion(
      question,
      `${def.id}-sk${index + 1}`,
      { includeLinks: true },
    )),
    exam: (def.exam ?? []).map((question, index) => buildQuestion(
      question,
      `${def.id}-ex${index + 1}`,
      { includeLinks: true, command: true },
    )),
  };
}

export function makeTopics(defs) {
  return defs.map(makeTopic);
}
