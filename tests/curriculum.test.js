import { describe, expect, test } from 'bun:test';
import { TOPICS } from '../data/topics/index.js';
import { SUBJECTS } from '../data/subjects.js';
import { computeMastery } from '../src/engines/mastery.js';
import { markQuestion } from '../src/engines/marking.js';
import { parseCurriculumCsv, makeCustomTopic } from '../src/curriculum.js';
import { duplicatePrompts, weakAcceptFindings, mcqAnswerCounts, topicQuestions } from '../tools/lesson-quality.js';

const subjectIds = new Set(SUBJECTS.map((s) => s.id));
const topicIds = new Set(TOPICS.map((t) => t.id));
const questionIds = new Set();
const flashcardIds = new Set();
const fullTopics = TOPICS.filter((t) => !t.outline);
const mapTopics = TOPICS.filter((t) => t.source === 'revix-map');

const pointsOf = (q) => q.points ?? [];

describe('curriculum integrity', () => {
  test('there are enough subjects and topics to make a real product', () => {
    expect(SUBJECTS.length).toBeGreaterThanOrEqual(20);
    expect(TOPICS.length).toBeGreaterThanOrEqual(50);
    expect(new Set(TOPICS.map((t) => t.id)).size, 'topic ids must be unique').toBe(TOPICS.length);
  });

  test('every school subject has REVIX library topics', () => {
    for (const subject of SUBJECTS) {
      expect(subject.library, `${subject.id} should be in the library`).toBe(true);
      expect(fullTopics.some((t) => t.subject === subject.id), `${subject.id} has no full topics`).toBe(true);
    }
  });

  test('every subject has full Year 10 and Year 11 GCSE topic lessons', () => {
    expect(mapTopics.length, 'all 212 map rows should have lesson content').toBe(212);
    for (const subject of SUBJECTS) {
      const map = mapTopics.filter((t) => t.subject === subject.id);
      expect(map.length, `${subject.id} has too few map lessons`).toBeGreaterThanOrEqual(8);
      expect(map.some((t) => t.year === 10), `${subject.id} has no Year 10 map lesson`).toBe(true);
      expect(map.some((t) => t.year === 11), `${subject.id} has no Year 11 map lesson`).toBe(true);
      for (const topic of map) {
        const where = topic.id;
        expect(Boolean(topic.outline), `${where} must not be an outline`).toBe(false);
        expect(topic.source, `${where} should keep its REVIX topic source`).toBe('revix-map');
        expect(topic.title.length, where).toBeGreaterThan(3);
        expect(topic.subtitle.length, where).toBeGreaterThan(3);
        expect(topic.objectives.length, where).toBeGreaterThanOrEqual(3);
        expect(topic.minutes, where).toBeGreaterThanOrEqual(20);
        expect(topic.keyTerms.length, where).toBeGreaterThanOrEqual(4);
        expect(topic.keyFacts.length, where).toBeGreaterThanOrEqual(4);
        expect(topic.misconceptions.length, where).toBeGreaterThanOrEqual(3);
        expect(topic.summary.length, where).toBeGreaterThanOrEqual(4);
        expect(topic.sections.length, where).toBeGreaterThanOrEqual(4);
        expect(topic.flashcards.length, where).toBeGreaterThanOrEqual(5);
        expect(topic.skillsCheck.length, where).toBeGreaterThanOrEqual(5);
        expect(topic.exam.length, where).toBeGreaterThanOrEqual(3);
        expect(topic.exam.every((q) => Boolean(q.command)), `${where} exam questions need command words`).toBe(true);
        expect(topic.skillsCheck.some((q) => q.type === 'mcq'), `${where} needs an mcq`).toBe(true);
        expect(topic.skillsCheck.some((q) => q.type === 'gap' || q.type === 'numeric'), `${where} needs recall practice`).toBe(true);
        expect(topic.skillsCheck.some((q) => q.type === 'short' || q.type === 'extended'), `${where} needs written practice`).toBe(true);
        expect(topic.exam.some((q) => q.type === 'short' || q.type === 'extended'), `${where} needs written exam practice`).toBe(true);
        const assessed = new Set([...topic.skillsCheck, ...topic.exam].flatMap((q) => q.objectives ?? []));
        for (const objective of topic.objectives) {
          expect(assessed.has(objective.id), `${where} does not assess ${objective.id}`).toBe(true);
        }
        for (const section of topic.sections) {
          const words = section.blocks
            .filter((b) => b.type === 'text')
            .map((b) => b.html.replace(/<[^>]+>/g, ' '))
            .join(' ')
            .split(/\s+/)
            .filter(Boolean).length;
          expect(words, `${where}/${section.id} needs real teaching text`).toBeGreaterThanOrEqual(45);
          expect(section.blocks.some((b) => b.type === 'check'), `${where}/${section.id} needs an inline check`).toBe(true);
          expect(section.blocks.some((b) => !['text', 'check'].includes(b.type)), `${where}/${section.id} needs a teaching block`).toBe(true);
        }
      }
    }
  });

  test('every GCSE topic lesson marks all of its own model answers at full marks', () => {
    for (const topic of mapTopics) {
      const inline = topic.sections.flatMap((s) => s.blocks.filter((b) => b.type === 'check').map((b) => b.question));
      for (const q of [...inline, ...topic.skillsCheck, ...topic.exam]) {
        if (!q.model || !['short', 'extended'].includes(q.type ?? 'short')) continue;
        const result = markQuestion(q, q.model);
        expect(result.awarded, `${topic.id}/${q.id} model scored ${result.awarded}/${result.max}`).toBe(result.max);
      }
    }
  });

  test('GCSE topic lessons have fresh questions, accurate marks and fair marking', () => {
    for (const topic of mapTopics) {
      expect(duplicatePrompts(topic), `${topic.id} repeats a question`).toEqual([]);
      for (const { q } of topicQuestions(topic)) {
        if (q.type === 'short' || q.type === 'extended') {
          const total = (q.points ?? []).reduce((sum, point) => sum + (point.marks ?? 1), 0);
          expect(q.marks, `${topic.id}/${q.id} marks must equal the marking points`).toBe(total);
          expect(weakAcceptFindings(q), `${topic.id}/${q.id} has weak accepts`).toEqual([]);
        }
      }
      for (const q of topic.exam) {
        expect(Boolean(q.guide), `${topic.id}/${q.id} needs exam guidance`).toBe(true);
      }
    }
  });

  test('multiple-choice answers are balanced overall and within each subject', () => {
    const counts = mcqAnswerCounts(mapTopics);
    const total = counts.reduce((sum, count) => sum + count, 0);
    expect(total).toBeGreaterThan(500);
    for (const [index, count] of counts.entries()) {
      const label = String.fromCharCode(65 + index);
      expect(count / total, `option ${label} is too rare`).toBeGreaterThan(0.18);
      expect(count / total, `option ${label} is too common`).toBeLessThan(0.32);
    }
    const bySubject = new Map();
    for (const topic of mapTopics) {
      if (!bySubject.has(topic.subject)) bySubject.set(topic.subject, []);
      bySubject.get(topic.subject).push(topic);
    }
    for (const [subject, topics] of bySubject) {
      const subjectCounts = mcqAnswerCounts(topics);
      const spread = Math.max(...subjectCounts) - Math.min(...subjectCounts);
      expect(spread, `${subject} answer positions are skewed: ${subjectCounts.join('/')}`).toBeLessThanOrEqual(1);
    }
  });

  test('topic map entries are unique and use real subjects', () => {
    const ids = new Set();
    for (const topic of mapTopics) {
      expect(ids.has(topic.id), `duplicate map id ${topic.id}`).toBe(false);
      ids.add(topic.id);
      expect(subjectIds.has(topic.subject), `${topic.id} has an unknown subject`).toBe(true);
      expect([10, 11].includes(topic.year), `${topic.id} has an invalid year`).toBe(true);
    }
  });

  test('every topic is complete and connected', () => {
    for (const topic of fullTopics) {
      const where = `topic ${topic.id}`;
      expect(topic.id, where).toMatch(/^[a-z0-9-]+$/);
      expect(subjectIds.has(topic.subject), `${where} has an unknown subject`).toBe(true);
      expect(topic.title?.length, where).toBeGreaterThan(3);
      expect(topic.subtitle?.length, where).toBeGreaterThan(3);
      expect(topic.objectives.length, where).toBeGreaterThanOrEqual(3);
      expect(topic.keyTerms.length, where).toBeGreaterThanOrEqual(3);
      expect(topic.keyFacts.length, where).toBeGreaterThanOrEqual(3);
      expect(topic.summary.length, where).toBeGreaterThanOrEqual(3);
      expect(topic.sections.length, where).toBeGreaterThanOrEqual(4);
      for (const prerequisite of topic.prerequisites ?? []) {
        expect(topicIds.has(prerequisite), `${where} has a missing prerequisite ${prerequisite}`).toBe(true);
      }
      const objectiveIds = new Set(topic.objectives.map((o) => o.id));
      for (const question of [...topic.skillsCheck, ...topic.exam]) {
        for (const objective of question.objectives ?? []) {
          expect(objectiveIds.has(objective), `${where}/${question.id} references missing objective ${objective}`).toBe(true);
        }
      }
    }
  });

  test('every question is answerable and has a marking scheme', () => {
    for (const topic of fullTopics) {
      expect(topic.skillsCheck.length, topic.id).toBeGreaterThanOrEqual(5);
      expect(topic.exam.length, topic.id).toBeGreaterThanOrEqual(2);
      const sectionIds = new Set(topic.sections.map((s) => s.id));

      for (const q of [...topic.skillsCheck, ...topic.exam]) {
        const where = `${topic.id}/${q.id}`;
        expect(questionIds.has(q.id), `duplicate question id ${q.id}`).toBe(false);
        questionIds.add(q.id);
        expect(q.prompt?.length, where).toBeGreaterThan(8);
        if (q.section) expect(sectionIds.has(q.section), `${where} has unknown section`).toBe(true);

        if (q.type === 'mcq') {
          expect(q.options.length, where).toBeGreaterThanOrEqual(3);
          expect(q.answer, where).toBeGreaterThanOrEqual(0);
          expect(q.answer, where).toBeLessThan(q.options.length);
        } else if (q.type === 'numeric') {
          expect(typeof q.answer, where).toBe('number');
          expect(Number.isFinite(q.answer), where).toBe(true);
        } else if (q.type === 'gap') {
          expect(Array.isArray(q.accepts) && q.accepts.length, where).toBeGreaterThan(0);
        } else if (q.type === 'algebra') {
          expect(typeof q.answer, where).toBe('string');
          const marked = markQuestion(q, q.answer);
          expect(marked.correct, `${where} model answer does not mark itself correct`).toBe(true);
        } else {
          expect(q.points?.length, where).toBeGreaterThan(0);
          for (const point of pointsOf(q)) {
            expect(point.text?.length, where).toBeGreaterThan(2);
            const hasMatcher = (point.accept?.length ?? 0) > 0 || point.pattern || point.groups?.length;
            expect(Boolean(hasMatcher), `${where} point ${point.id} has no matcher`).toBe(true);
          }
        }
      }
    }
  });

  test('every skills check marks its own model answer well', () => {
    for (const topic of fullTopics) {
      for (const q of [...topic.skillsCheck, ...topic.exam]) {
        if (!q.model || q.needsHumanReview) continue;
        if (!['short', 'extended'].includes(q.type ?? 'short')) continue;
        const result = markQuestion(q, q.model);
        expect(result.awarded, `${topic.id}/${q.id} model answer scored ${result.awarded}/${result.max}`).toBeGreaterThan(0);
      }
    }
  });

  test('new library topics mark their model answers at full marks', () => {
    const originalSubjects = new Set(['maths', 'biology', 'chemistry', 'physics', 'english', 'geography', 'computer-science']);
    for (const topic of fullTopics.filter((t) => !originalSubjects.has(t.subject))) {
      const inline = topic.sections.flatMap((s) => s.blocks.filter((b) => b.type === 'check').map((b) => b.question));
      for (const q of [...topic.skillsCheck, ...topic.exam, ...inline]) {
        if (!q.model || !['short', 'extended'].includes(q.type ?? 'short')) continue;
        const result = markQuestion(q, q.model);
        expect(result.awarded, `${topic.id}/${q.id} model scored ${result.awarded}/${result.max}`).toBe(result.max);
      }
    }
  });

  test('every flashcard is unique and attached to a real topic', () => {
    for (const topic of fullTopics) {
      expect(topic.flashcards.length, topic.id).toBeGreaterThanOrEqual(4);
      for (const card of topic.flashcards) {
        expect(flashcardIds.has(card.id), `duplicate flashcard ${card.id}`).toBe(false);
        flashcardIds.add(card.id);
        expect(card.front?.length).toBeGreaterThan(2);
        expect(card.back?.length).toBeGreaterThan(0);
      }
    }
  });

  test('lesson blocks are renderable and inline checks are valid', () => {
    const allowed = new Set(['text', 'terms', 'formula', 'list', 'callout', 'poem', 'steps', 'diagram', 'check', 'try', 'sort']);
    for (const topic of fullTopics) {
      for (const section of topic.sections) {
        expect(section.id).toMatch(/^s\d+$/);
        expect(section.title?.length).toBeGreaterThan(2);
        expect(section.blocks.length).toBeGreaterThan(0);
        for (const block of section.blocks) {
          expect(allowed.has(block.type), `${topic.id}/${section.id} unknown block ${block.type}`).toBe(true);
          if (block.type === 'check') {
            const q = block.question;
            expect(q.id?.length).toBeGreaterThan(3);
            expect(questionIds.has(q.id), `duplicate inline question ${q.id}`).toBe(false);
            questionIds.add(q.id);
            if (q.type === 'mcq') {
              expect(q.answer).toBeGreaterThanOrEqual(0);
              expect(q.answer).toBeLessThan(q.options.length);
            }
            if (q.type === 'algebra') {
              expect(markQuestion(q, q.answer).correct).toBe(true);
            }
          }
          if (block.type === 'diagram' && block.hotspots) {
            for (const spot of block.hotspots) {
              expect(spot.answer).toBeGreaterThanOrEqual(0);
              expect(spot.answer).toBeLessThan(spot.options.length);
            }
          }
          if (block.type === 'steps') {
            expect(block.steps.length).toBeGreaterThan(1);
            expect(block.answer?.length).toBeGreaterThan(0);
            if (block.practice?.mode === 'algebra') expect(typeof block.practice.answer).toBe('string');
            if (block.practice && block.practice.mode !== 'algebra') expect(typeof block.practice.answer).toBe('number');
          }
        }
      }
    }
  });

  test('mastery starts empty for every topic', () => {
    for (const topic of TOPICS) {
      const m = computeMastery(topic, {}, new Date('2026-01-01T00:00:00Z'));
      expect(m.status).toBe('not-started');
      expect(m.score).toBe(0);
    }
  });
});

describe('curriculum import', () => {
  test('reads the documented five-column format', () => {
    const csv = 'subject,year,title,summary,objectives\nMathematics,10,Surds,Simplify and calculate with surds,Use surd rules; Rationalise denominators';
    const { rows, errors } = parseCurriculumCsv(csv);
    expect(errors.length).toBe(0);
    expect(rows.length).toBe(1);
    expect(rows[0].subject).toBe('maths');
    expect(rows[0].year).toBe(10);
    expect(rows[0].title).toBe('Surds');
    expect(rows[0].summary).toBe('Simplify and calculate with surds');
    expect(rows[0].objectives).toEqual(['Use surd rules', 'Rationalise denominators']);
  });

  test('keeps the simple three-column format', () => {
    const { rows } = parseCurriculumCsv('Biology,Enzymes,Lock and key; Denature');
    expect(rows[0].subject).toBe('biology');
    expect(rows[0].title).toBe('Enzymes');
    expect(rows[0].objectives).toEqual(['Lock and key', 'Denature']);
  });

  test('handles quoted commas in a title', () => {
    const { rows } = parseCurriculumCsv('subject,title,objectives\nMathematics,"Vectors, column form",Add vectors');
    expect(rows[0].title).toBe('Vectors, column form');
  });

  test('an imported outline keeps its year and summary', () => {
    const topic = makeCustomTopic({
      subject: 'maths', title: 'Surds', summary: 'Simplify surds', year: 11, objectives: ['Use surd rules'],
    });
    expect(topic.year).toBe(11);
    expect(topic.subtitle).toBe('Simplify surds');
    expect(topic.outline).toBe(true);
  });
});
