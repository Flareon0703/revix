/**
 * REVIX progress: XP, levels, streaks, daily missions and achievements.
 * Streaks never punish a break. One rest day is always allowed.
 */

export const XP = {
  section: 6,
  lesson: 45,
  skillsAttempt: 15,
  skillsMark: 4,
  examQuestion: 12,
  examMark: 6,
  examComplete: 20,
  flashcard: 3,
  recall: 4,
  review: 8,
  mastery: 150,
  mistakeRetry: 6,
  returnToLesson: 8,
  mission: 35,
  achievement: 50,
};

export const DAY_MS = 86400000;

export function dayKey(date = new Date()) {
  const d = new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function daysBetween(aKey, bKey) {
  const a = new Date(`${aKey}T00:00:00`);
  const b = new Date(`${bKey}T00:00:00`);
  return Math.round((b - a) / DAY_MS);
}

const TITLES = [
  { min: 1, title: 'Starter' },
  { min: 3, title: 'Explorer' },
  { min: 5, title: 'Practitioner' },
  { min: 8, title: 'Scholar' },
  { min: 11, title: 'Specialist' },
  { min: 15, title: 'Strategist' },
  { min: 20, title: 'Master' },
  { min: 30, title: 'Legend' },
];

export function xpForLevel(level) {
  if (level <= 1) return 0;
  return Math.round(160 * (level - 1) ** 1.6);
}

export function levelInfo(xp = 0) {
  let level = 1;
  while (xpForLevel(level + 1) <= xp && level < 60) level += 1;
  const current = xpForLevel(level);
  const next = xpForLevel(level + 1);
  const pct = next > current ? Math.round(((xp - current) / (next - current)) * 100) : 100;
  const title = [...TITLES].reverse().find((t) => level >= t.min)?.title ?? 'Starter';
  return {
    level,
    title,
    xp,
    current,
    next,
    into: xp - current,
    needed: Math.max(0, next - xp),
    pct: Math.max(0, Math.min(100, pct)),
  };
}

export function touchStreak(streak = {}, today = dayKey()) {
  const current = streak.current ?? 0;
  const best = streak.best ?? 0;
  const lastDay = streak.lastDay ?? null;
  if (lastDay === today) return { ...streak, current, best, lastDay: today, rested: false };

  let next = current;
  let rested = false;
  if (!lastDay) next = 1;
  else {
    const gap = daysBetween(lastDay, today);
    if (gap === 1) next = current + 1;
    else if (gap === 2) { next = current; rested = true; }
    else next = 1;
  }
  return { ...streak, current: next, best: Math.max(best, next), lastDay: today, rested };
}

export function weekDays(now = new Date(), state) {
  const out = [];
  const base = new Date(now);
  base.setHours(0, 0, 0, 0);
  const mondayOffset = (base.getDay() + 6) % 7;
  base.setDate(base.getDate() - mondayOffset);
  const labels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  for (let i = 0; i < 7; i += 1) {
    const d = new Date(base.getTime() + i * DAY_MS);
    const key = dayKey(d);
    const day = state.activity?.[key];
    out.push({
      key,
      label: labels[i],
      xp: day?.xp ?? 0,
      active: Boolean(day && (day.xp > 0 || day.actions > 0)),
      isToday: key === dayKey(now),
      isFuture: d.getTime() > new Date(now).setHours(23, 59, 59, 999),
    });
  }
  return out;
}

export function todayStats(state, now = new Date()) {
  return state.activity?.[dayKey(now)] ?? { xp: 0, actions: 0, sections: 0, cards: 0, questions: 0, minutes: 0, topics: [] };
}

/* ---------------- missions ---------------- */

export function dailyMissions(state, now = new Date()) {
  const today = todayStats(state, now);
  const recentTopics = new Set(today.topics ?? []);
  const base = [
    {
      id: 'warm-up',
      label: 'Warm up with 5 recall questions',
      metric: () => today.questions ?? 0,
      target: 5,
      xp: XP.mission,
      href: '#/revise/quickfire',
    },
    {
      id: 'memory',
      label: 'Review 10 flashcards',
      metric: () => today.cards ?? 0,
      target: 10,
      xp: XP.mission,
      href: '#/revise/flashcards',
    },
    {
      id: 'deep',
      label: 'Complete 2 lesson sections',
      metric: () => today.sections ?? 0,
      target: 2,
      xp: XP.mission,
      href: null,
    },
    {
      id: 'explore',
      label: 'Study 2 different topics',
      metric: () => recentTopics.size,
      target: 2,
      xp: XP.mission,
      href: null,
    },
  ];
  const seed = Number(dayKey(now).replace(/-/g, '')) % base.length;
  const chosen = [base[seed], base[(seed + 1) % base.length], base[(seed + 2) % base.length]];
  const claimed = state.missions?.[dayKey(now)]?.claimed ?? [];
  return chosen.map((m) => {
    const progress = Math.min(m.target, m.metric());
    return {
      ...m,
      progress,
      done: progress >= m.target,
      claimed: claimed.includes(m.id),
      pct: Math.round((progress / m.target) * 100),
    };
  });
}

export function isoWeekKey(now = new Date()) {
  const d = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.ceil((((d - yearStart) / DAY_MS) + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}

const WEEKLY = [
  {
    id: 'cards',
    label: 'Review 60 flashcards this week',
    target: 60,
    xp: 120,
    metric: (state) => Object.values(state.activity ?? {}).reduce((sum, d) => sum + (d.cards ?? 0), 0),
  },
  {
    id: 'marks',
    label: 'Earn 40 marks in exam practice',
    target: 40,
    xp: 150,
    metric: (state) => Object.values(state.activity ?? {}).reduce((sum, d) => sum + (d.marks ?? 0), 0),
  },
  {
    id: 'sections',
    label: 'Complete 12 lesson sections',
    target: 12,
    xp: 130,
    metric: (state) => Object.values(state.activity ?? {}).reduce((sum, d) => sum + (d.sections ?? 0), 0),
  },
];

export function weeklyChallenge(state, now = new Date()) {
  const week = isoWeekKey(now);
  const start = new Date(now);
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  start.setHours(0, 0, 0, 0);
  const thisWeek = {};
  for (const [key, day] of Object.entries(state.activity ?? {})) {
    if (new Date(`${key}T00:00:00`).getTime() >= start.getTime()) thisWeek[key] = day;
  }
  const spec = WEEKLY[Number(week.replace(/\D/g, '')) % WEEKLY.length];
  const progress = Math.min(spec.target, spec.metric({ activity: thisWeek }));
  const claimed = state.challenges?.[week]?.claimed;
  return {
    ...spec,
    week,
    progress,
    done: progress >= spec.target,
    claimed: Boolean(claimed),
    pct: Math.round((progress / spec.target) * 100),
  };
}

/* ---------------- achievements ---------------- */

export const ACHIEVEMENTS = [
  { id: 'first-step', name: 'First step', desc: 'Complete your first lesson section', tone: 'brand', check: (c) => c.totals.sections >= 1 },
  { id: 'lesson-one', name: 'Lesson learned', desc: 'Finish a full lesson', tone: 'brand', check: (c) => c.totals.lessons >= 1 },
  { id: 'first-check', name: 'Checked', desc: 'Complete a Skills Check', tone: 'brand', check: (c) => c.totals.skills >= 1 },
  { id: 'full-marks', name: 'Full marks', desc: 'Get 100% on a Skills Check', tone: 'teal', check: (c) => c.bestSkills === 100 },
  { id: 'exam-ready', name: 'Exam ready', desc: 'Answer 3 GCSE-style questions', tone: 'brand', check: (c) => c.totals.examQuestions >= 3 },
  { id: 'thinker', name: 'Thinker', desc: 'Write a full-mark extended answer', tone: 'teal', check: (c) => c.fullExtended >= 1 },
  { id: 'flash-25', name: 'Memory maker', desc: 'Review 25 flashcards', tone: 'amber', check: (c) => c.totals.cards >= 25 },
  { id: 'reviewer', name: 'Comeback', desc: 'Return to a topic you struggled with', tone: 'amber', check: (c) => c.totals.returns >= 1 },
  { id: 'streak-3', name: 'Three in a row', desc: 'Learn on 3 days in a row', tone: 'amber', check: (c) => c.streakBest >= 3 },
  { id: 'streak-7', name: 'Week of learning', desc: 'Learn on 7 days in a row', tone: 'amber', check: (c) => c.streakBest >= 7 },
  { id: 'master-1', name: 'Mastered', desc: 'Master your first topic', tone: 'teal', check: (c) => c.mastered >= 1 },
  { id: 'master-3', name: 'Mastery run', desc: 'Master 3 topics', tone: 'teal', check: (c) => c.mastered >= 3 },
  { id: 'explorer', name: 'Explorer', desc: 'Study 3 different subjects', tone: 'brand', check: (c) => c.subjectsStudied >= 3 },
  { id: 'level-5', name: 'Level 5', desc: 'Reach level 5', tone: 'brand', check: (c) => c.level >= 5 },
  { id: 'level-10', name: 'Level 10', desc: 'Reach level 10', tone: 'brand', check: (c) => c.level >= 10 },
  { id: 'night-before', name: 'Last-minute hero', desc: 'Use last-minute revision', tone: 'amber', check: (c) => c.totals.lastMinute >= 1 },
];

export function achievementContext(state, derived) {
  const activity = Object.values(state.activity ?? {});
  const topics = state.topics ?? {};
  const topicValues = Object.values(topics);
  const studiedSubjects = new Set(
    Object.entries(topics)
      .filter(([, t]) => t.lesson?.startedAt || (t.skills ?? []).length)
      .map(([id]) => derived.topicById.get(id)?.subject)
      .filter(Boolean),
  );
  return {
    totals: {
      sections: activity.reduce((s, d) => s + (d.sections ?? 0), 0),
      lessons: Object.values(topics).filter((t) => t.lesson?.completedAt).length,
      skills: Object.values(topics).reduce((s, t) => s + (t.skills?.length ?? 0), 0),
      examQuestions: Object.values(topics).reduce(
        (s, t) => s + (t.exams ?? []).reduce((n, e) => n + (e.questions ?? 1), 0), 0,
      ),
      cards: activity.reduce((s, d) => s + (d.cards ?? 0), 0),
      returns: activity.reduce((s, d) => s + (d.returns ?? 0), 0),
      lastMinute: activity.reduce((s, d) => s + (d.lastMinute ?? 0), 0),
    },
    bestSkills: Math.max(0, ...topicValues.map((t) => Math.max(0, ...(t.skills ?? []).map((s) => s.pct)))),
    fullExtended: Object.values(topics).reduce(
      (s, t) => s + (t.exams ?? []).filter((e) => e.fullExtended).length, 0),
    streakBest: state.streak?.best ?? 0,
    mastered: topicValues.filter((t) => derived.statusOf(t) === 'mastered').length,
    subjectsStudied: studiedSubjects.size,
    level: levelInfo(state.xp ?? 0).level,
  };
}

export function syncAchievements(state, derived) {
  const ctx = achievementContext(state, derived);
  const unlocked = { ...(state.achievements ?? {}) };
  const fresh = [];
  for (const achievement of ACHIEVEMENTS) {
    if (!unlocked[achievement.id] && achievement.check(ctx)) {
      unlocked[achievement.id] = new Date().toISOString();
      fresh.push(achievement);
    }
  }
  return { unlocked, fresh };
}

export function xpToNextLevel(xp) {
  const info = levelInfo(xp);
  return info.needed;
}
