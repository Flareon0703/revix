import { describe, expect, test } from 'bun:test';
import { computeMastery, masteryDistribution, averageScore } from '../src/engines/mastery.js';

const DAY = 86400000;
const base = new Date('2026-01-10T10:00:00Z');
const later = (days) => new Date(base.getTime() + days * DAY).toISOString();

const topic = {
  id: 't',
  title: 'Test topic',
  sections: [{ id: 's1' }, { id: 's2' }, { id: 's3' }],
  exam: [],
};

function state(overrides = {}) {
  return { lesson: {}, skills: [], exams: [], recall: [], ...overrides };
}

describe('mastery statuses', () => {
  test('not started with no evidence', () => {
    const m = computeMastery(topic, state(), base);
    expect(m.status).toBe('not-started');
    expect(m.score).toBe(0);
    expect(m.nextStep.id).toBe('lesson');
  });

  test('learning after starting but before finishing the lesson', () => {
    const m = computeMastery(topic, state({
      lesson: { startedAt: base.toISOString(), sections: { s1: later(0) }, completedAt: null },
    }), base);
    expect(m.status).toBe('learning');
    expect(m.evidence.doneSections).toBe(1);
  });

  test('finishing the lesson alone never awards mastery', () => {
    const m = computeMastery(topic, state({
      lesson: {
        startedAt: base.toISOString(),
        completedAt: later(1),
        sections: { s1: later(0), s2: later(0), s3: later(1) },
      },
    }), base);
    expect(m.status).toBe('developing');
    expect(m.score).toBeLessThan(40);
    expect(m.gates.find((g) => g.id === 'skills').met).toBe(false);
  });

  test('needs exam practice after a strong skills check', () => {
    const m = computeMastery(topic, state({
      lesson: { startedAt: base.toISOString(), completedAt: later(1), sections: { s1: later(0), s2: later(1), s3: later(1) } },
      skills: [{ pct: 88, awarded: 22, max: 25, at: later(2) }],
    }), base);
    expect(m.status).toBe('nearly-mastered');
    expect(m.gates.find((g) => g.id === 'exam').met).toBe(false);
    expect(m.nextStep.id).toBe('exam');
  });

  test('mastered requires later retention evidence', () => {
    const withoutRecall = computeMastery(topic, state({
      lesson: { startedAt: base.toISOString(), completedAt: later(1), sections: { s1: later(0), s2: later(1), s3: later(1) } },
      skills: [{ pct: 90, awarded: 9, max: 10, at: later(2) }],
      exams: [{ pct: 80, awarded: 8, max: 10, at: later(3) }],
    }), base);
    expect(withoutRecall.status).toBe('nearly-mastered');
    expect(withoutRecall.gates.find((g) => g.id === 'retention').met).toBe(false);

    const withRecall = computeMastery(topic, state({
      lesson: { startedAt: base.toISOString(), completedAt: later(1), sections: { s1: later(0), s2: later(1), s3: later(1) } },
      skills: [{ pct: 90, awarded: 9, max: 10, at: later(2) }],
      exams: [{ pct: 80, awarded: 8, max: 10, at: later(3) }],
      recall: [{ pct: 85, at: later(6), correct: 17, total: 20 }],
    }), base);
    expect(withRecall.status).toBe('mastered');
    expect(withRecall.gates.every((g) => g.met)).toBe(true);
  });

  test('a later failed recall sends mastery back for practice', () => {
    const m = computeMastery(topic, state({
      lesson: { startedAt: base.toISOString(), completedAt: later(1), sections: { s1: later(0), s2: later(1), s3: later(1) } },
      skills: [{ pct: 95, awarded: 19, max: 20, at: later(2) }],
      exams: [{ pct: 90, awarded: 9, max: 10, at: later(3) }],
      recall: [
        { pct: 90, at: later(6), correct: 18, total: 20 },
        { pct: 40, at: later(12), correct: 8, total: 20 },
      ],
    }), base);
    expect(m.status).toBe('nearly-mastered');
    expect(m.regressed).toBe(true);
  });

  test('a recall within 3 days of the skills check does not prove retention', () => {
    const m = computeMastery(topic, state({
      lesson: { startedAt: base.toISOString(), completedAt: later(1), sections: { s1: later(0), s2: later(1), s3: later(1) } },
      skills: [{ pct: 90, awarded: 9, max: 10, at: later(2) }],
      exams: [{ pct: 80, awarded: 8, max: 10, at: later(3) }],
      recall: [{ pct: 100, at: later(4), correct: 10, total: 10 }],
    }), base);
    expect(m.status).toBe('nearly-mastered');
  });

  test('weak exam performance keeps a topic developing', () => {
    const m = computeMastery(topic, state({
      lesson: { startedAt: base.toISOString(), completedAt: later(1), sections: { s1: later(0), s2: later(1), s3: later(1) } },
      skills: [{ pct: 85, awarded: 17, max: 20, at: later(2) }],
      exams: [{ pct: 30, awarded: 3, max: 10, at: later(3) }],
    }), base);
    expect(m.status).toBe('developing');
  });

  test('score stays in range and parts are weighted', () => {
    const m = computeMastery(topic, state({
      lesson: { startedAt: base.toISOString(), completedAt: later(1), sections: { s1: later(0), s2: later(1), s3: later(1) } },
      skills: [{ pct: 100, at: later(2) }],
      exams: [{ pct: 100, at: later(3) }],
      recall: [{ pct: 100, at: later(9) }],
    }), base);
    expect(m.score).toBeGreaterThan(90);
    expect(m.score).toBeLessThanOrEqual(100);
    expect(Object.values(m.parts).reduce((s, p) => s + p.weight, 0)).toBe(100);
  });
});

describe('mastery summaries', () => {
  test('distribution and averages', () => {
    const dist = masteryDistribution([{ status: 'mastered' }, { status: 'mastered' }, { status: 'learning' }, {}]);
    expect(dist.mastered).toBe(2);
    expect(dist.learning).toBe(1);
    expect(dist['not-started']).toBe(1);
    expect(averageScore([{ status: 'mastered', score: 90 }, { status: 'learning', score: 10 }, { status: 'not-started', score: 0 }])).toBe(50);
    expect(averageScore([{ status: 'not-started', score: 0 }])).toBe(0);
  });

  test('a self-reported last-minute check does not prove retention', () => {
    const m = computeMastery(topic, state({
      lesson: { startedAt: later(0), completedAt: later(1), sections: { s1: later(0), s2: later(0), s3: later(1) } },
      skills: [{ pct: 90, awarded: 18, max: 20, at: later(2) }],
      exams: [{ pct: 80, awarded: 8, max: 10, at: later(3) }],
      recall: [{ pct: 100, at: later(9), kind: 'lastminute', selfReport: true }],
    }), new Date(later(10)));
    expect(m.status).toBe('nearly-mastered');
    expect(m.evidence.laterSuccess).toBe(false);
  });

  test('a marked recall still proves retention', () => {
    const m = computeMastery(topic, state({
      lesson: { startedAt: later(0), completedAt: later(1), sections: { s1: later(0), s2: later(0), s3: later(1) } },
      skills: [{ pct: 90, awarded: 18, max: 20, at: later(2) }],
      exams: [{ pct: 80, awarded: 8, max: 10, at: later(3) }],
      recall: [{ pct: 85, at: later(9), kind: 'quickfire' }],
    }), new Date(later(10)));
    expect(m.status).toBe('mastered');
    expect(m.evidence.laterSuccess).toBe(true);
  });
});
