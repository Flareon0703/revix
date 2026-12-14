import { describe, expect, test } from 'bun:test';
import { createCard, rateCard, isDue, buildQueue, dueCount, intervalLabel, dueLabel } from '../src/engines/srs.js';

const DAY = 86400000;
const now = new Date('2026-02-01T09:00:00Z');

describe('spaced repetition scheduling', () => {
  test('a new card is due immediately', () => {
    const card = createCard('c1', now);
    expect(isDue(card, now)).toBe(true);
    expect(card.interval).toBe(0);
    expect(card.reps).toBe(0);
  });

  test('good ratings grow the interval', () => {
    let card = createCard('c1', now);
    card = rateCard(card, 'good', now);
    expect(card.interval).toBe(1);
    card = rateCard(card, 'good', new Date(now.getTime() + DAY));
    expect(card.interval).toBe(3);
    card = rateCard(card, 'good', new Date(now.getTime() + 4 * DAY));
    expect(card.interval).toBeGreaterThan(3);
    expect(card.reps).toBe(3);
  });

  test('easy schedules further ahead than good', () => {
    let easy = rateCard(createCard('a', now), 'easy', now);
    let good = rateCard(createCard('b', now), 'good', now);
    expect(new Date(easy.due).getTime()).toBeGreaterThan(new Date(good.due).getTime());
  });

  test('again comes back soon and lowers ease without breaking', () => {
    let card = rateCard(createCard('c', now), 'good', now);
    card = rateCard(card, 'again', now);
    expect(card.interval).toBe(0);
    expect(card.ease).toBeLessThan(2.3);
    expect(card.lapses).toBe(1);
    expect(new Date(card.due).getTime()).toBeLessThan(now.getTime() + DAY);
  });

  test('ease and intervals stay inside safe limits', () => {
    let card = createCard('c', now);
    for (let i = 0; i < 40; i += 1) {
      card = rateCard(card, 'easy', new Date(now.getTime() + i * DAY));
    }
    expect(card.ease).toBeLessThanOrEqual(2.9);
    expect(card.interval).toBeLessThanOrEqual(240);
    card = createCard('d', now);
    for (let i = 0; i < 20; i += 1) card = rateCard(card, 'again', now);
    expect(card.ease).toBeGreaterThanOrEqual(1.3);
  });

  test('queue puts due cards first, then new, then future', () => {
    const due = { ...createCard('due', now), reps: 2, due: new Date(now.getTime() - DAY).toISOString() };
    const future = { ...createCard('future', now), reps: 1, due: new Date(now.getTime() + 5 * DAY).toISOString() };
    const fresh = createCard('fresh', now);
    const queue = buildQueue([future, fresh, due], { now });
    expect(queue.map((c) => c.id)).toEqual(['due', 'fresh', 'future']);
    expect(dueCount([due, future, fresh], now)).toBe(2);
  });

  test('labels are human readable', () => {
    expect(intervalLabel(0)).toBe('now');
    expect(intervalLabel(1)).toBe('1 day');
    expect(intervalLabel(21)).toBe('21 days');
    expect(dueLabel(new Date(now.getTime() + DAY), now)).toBe('Due tomorrow');
  });
});
