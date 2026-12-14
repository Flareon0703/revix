import { describe, expect, test } from 'bun:test';
import {
  levelInfo, xpForLevel, dayKey, daysBetween, touchStreak, dailyMissions,
  weeklyChallenge, syncAchievements, ACHIEVEMENTS,
} from '../src/engines/progress.js';

describe('levels and XP', () => {
  test('level thresholds increase', () => {
    expect(xpForLevel(1)).toBe(0);
    expect(xpForLevel(2)).toBeGreaterThan(0);
    expect(xpForLevel(5)).toBeGreaterThan(xpForLevel(4));
  });

  test('level info progresses inside a level', () => {
    const l1 = levelInfo(0);
    expect(l1.level).toBe(1);
    expect(l1.pct).toBe(0);
    const l2 = levelInfo(xpForLevel(2));
    expect(l2.level).toBe(2);
    expect(l2.into).toBe(0);
    const mid = levelInfo(Math.round((xpForLevel(2) + xpForLevel(3)) / 2));
    expect(mid.level).toBe(2);
    expect(mid.pct).toBeGreaterThan(40);
    expect(levelInfo(999999).level).toBeGreaterThan(20);
  });
});

describe('streaks that do not punish rest', () => {
  test('consecutive days grow the streak', () => {
    let s = touchStreak({}, '2026-03-01');
    expect(s.current).toBe(1);
    s = touchStreak(s, '2026-03-02');
    expect(s.current).toBe(2);
    expect(s.best).toBe(2);
  });

  test('one rest day keeps the streak', () => {
    let s = { current: 4, best: 6, lastDay: '2026-03-01' };
    s = touchStreak(s, '2026-03-03');
    expect(s.current).toBe(4);
    expect(s.rested).toBe(true);
    s = touchStreak(s, '2026-03-04');
    expect(s.current).toBe(5);
  });

  test('a long break restarts gently, best is kept', () => {
    let s = { current: 9, best: 9, lastDay: '2026-03-01' };
    s = touchStreak(s, '2026-03-10');
    expect(s.current).toBe(1);
    expect(s.best).toBe(9);
  });

  test('same day does not double count', () => {
    const s = touchStreak({ current: 3, best: 3, lastDay: '2026-03-05' }, '2026-03-05');
    expect(s.current).toBe(3);
  });

  test('date helpers', () => {
    expect(dayKey(new Date('2026-12-09T23:00:00'))).toBe('2026-12-09');
    expect(daysBetween('2026-12-01', '2026-12-04')).toBe(3);
  });
});

describe('missions and challenges', () => {
  const state = {
    activity: {
      '2026-03-02': { xp: 40, actions: 3, sections: 2, cards: 4, questions: 6, topics: ['a', 'b'] },
    },
    missions: {},
    challenges: {},
  };

  test('daily missions are three, concrete and progress-aware', () => {
    const now = new Date('2026-03-02T12:00:00');
    const missions = dailyMissions(state, now);
    expect(missions.length).toBe(3);
    for (const m of missions) {
      expect(m.target).toBeGreaterThan(0);
      expect(m.xp).toBeGreaterThan(0);
      expect(m.progress).toBeGreaterThanOrEqual(0);
      expect(typeof m.done).toBe('boolean');
      expect(m.metric()).toBeGreaterThanOrEqual(0);
    }
  });

  test('weekly challenge grows with this week only', () => {
    const challenge = weeklyChallenge(state, new Date('2026-03-04T12:00:00'));
    expect(challenge.target).toBeGreaterThan(0);
    expect(challenge.pct).toBeGreaterThanOrEqual(0);
    expect(challenge.week).toMatch(/^\d{4}-W\d{2}$/);
  });
});

describe('achievements', () => {
  test('new profile has no achievements', () => {
    const derived = { topicById: new Map(), statusOf: () => 'not-started' };
    const result = syncAchievements({ xp: 0, topics: {}, activity: {}, achievements: {} }, derived);
    expect(result.fresh.length).toBe(0);
  });

  test('evidence unlocks achievements once', () => {
    const topicById = new Map([['t1', { id: 't1', subject: 'maths' }]]);
    const derived = {
      topicById,
      statusOf: (t) => (t.lesson?.completedAt ? 'mastered' : 'not-started'),
    };
    const state = {
      xp: 400,
      streak: { best: 3, current: 3, lastDay: '2026-03-02' },
      activity: { '2026-03-02': { sections: 4, cards: 30, returns: 1, lastMinute: 0, marks: 0 } },
      topics: {
        t1: { lesson: { completedAt: '2026-03-02T10:00:00Z' }, skills: [{ pct: 100 }] },
      },
      achievements: {},
    };
    const first = syncAchievements(state, derived);
    expect(first.fresh.length).toBeGreaterThan(3);
    expect(first.unlocked['first-step']).toBeTruthy();
    const second = syncAchievements({ ...state, achievements: first.unlocked }, derived);
    expect(second.fresh.length).toBe(0);
    expect(ACHIEVEMENTS.length).toBeGreaterThanOrEqual(12);
  });
});
