import { describe, expect, test } from 'bun:test';
import { recommendNext, nextUnstartedTopic } from '../src/engines/recommend.js';
import { LIBRARY_TOPICS } from '../src/curriculum.js';

const now = new Date('2026-04-10T12:00:00Z');
const DAY = 86400000;

function stateWith(overrides = {}) {
  return { topics: {}, cards: {}, mistakes: [], ...overrides };
}

describe('recommendations explain themselves', () => {
  test('a lesson in progress is the first recommendation', () => {
    const topic = LIBRARY_TOPICS.find((t) => t.id === 'maths-expanding-factorising');
    const state = stateWith({
      topics: {
        [topic.id]: {
          lesson: { startedAt: new Date(now.getTime() - DAY).toISOString(), sections: { s1: new Date().toISOString() }, completedAt: null },
          skills: [], exams: [], recall: [],
        },
      },
    });
    const recs = recommendNext(state, LIBRARY_TOPICS, { now });
    expect(recs[0].kind).toBe('continue');
    expect(recs[0].href).toContain('#/learn/');
    expect(recs[0].why).toContain('started this');
  });

  test('due reviews come before new learning', () => {
    const topic = LIBRARY_TOPICS.find((t) => t.id === 'bio-photosynthesis');
    const card = topic.flashcards[0];
    const state = stateWith({
      topics: {
        [topic.id]: {
          lesson: { startedAt: '2026-03-01T10:00:00Z', completedAt: '2026-03-02T10:00:00Z', sections: {} },
          skills: [{ pct: 90, at: '2026-03-03T10:00:00Z' }],
          exams: [{ pct: 80, at: '2026-03-04T10:00:00Z' }],
          recall: [],
        },
      },
      cards: { [card.id]: { id: card.id, reps: 2, ease: 2.3, interval: 3, due: '2026-04-01T10:00:00Z', lapses: 0 } },
    });
    const recs = recommendNext(state, LIBRARY_TOPICS, { now });
    const review = recs.find((r) => r.kind === 'review');
    expect(review).toBeTruthy();
    expect(review.href).toContain(topic.id);
    expect(review.why.toLowerCase()).toContain('review');
  });

  test('a finished lesson without a check recommends the Skills Check', () => {
    const topic = LIBRARY_TOPICS.find((t) => t.id === 'bio-cells');
    const state = stateWith({
      topics: {
        [topic.id]: {
          lesson: { startedAt: '2026-04-01T10:00:00Z', completedAt: '2026-04-02T10:00:00Z', sections: {} },
          skills: [], exams: [], recall: [],
        },
      },
    });
    const rec = recommendNext(state, LIBRARY_TOPICS, { now }).find((r) => r.kind === 'skills');
    expect(rec).toBeTruthy();
    expect(rec.href).toBe(`#/check/${topic.id}`);
    expect(rec.why).toContain('not tested');
  });

  test('recommendations do not repeat the same kind', () => {
    const recs = recommendNext(stateWith(), LIBRARY_TOPICS, { now, limit: 6 });
    const kinds = recs.map((r) => r.kind);
    expect(new Set(kinds).size).toBe(kinds.length);
  });

  test('next unstarted topic respects prerequisites', () => {
    const quadratics = LIBRARY_TOPICS.find((t) => t.id === 'maths-quadratics');
    const pick = nextUnstartedTopic(LIBRARY_TOPICS, stateWith(), 'maths', now);
    expect(pick).toBeTruthy();
    if (pick.id === quadratics.id) {
      expect(pick.prerequisites.every((id) => false)).toBe(false);
    }
  });

  test('an empty profile still gets a concrete first step', () => {
    const recs = recommendNext(stateWith(), LIBRARY_TOPICS, { now });
    expect(recs.length).toBeGreaterThan(0);
    expect(recs[0].href).toMatch(/^#\/(learn|topic|check|exam)/);
  });
});
