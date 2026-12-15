/**
 * REVIX store
 * -----------
 * Per-learner state in localStorage, with account switching, export/import and
 * a small event bus for XP, level ups, achievements and mastery moments.
 */

import { computeMastery } from './engines/mastery.js';
import { levelInfo, syncAchievements, touchStreak, dayKey, XP } from './engines/progress.js';
import { allTopics, SUBJECTS } from './curriculum.js';

const ACCOUNTS_KEY = 'revix.accounts.v1';
const STATE_PREFIX = 'revix.state.v1.';
const SCHEMA = 2;

const listeners = new Set();

function safeParse(raw, fallback) {
  try {
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function readLocal(key, fallback) {
  try {
    return safeParse(localStorage.getItem(key), fallback);
  } catch {
    return fallback;
  }
}

function writeLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function uid(prefix = 'p') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function defaultTopicState() {
  return {
    lesson: { startedAt: null, completedAt: null, sections: {}, lastIndex: 0, marked: [] },
    skills: [],
    exams: [],
    recall: [],
    notes: '',
  };
}

function defaultState(profileId) {
  return {
    version: SCHEMA,
    profileId,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    xp: 0,
    streak: { current: 0, best: 0, lastDay: null },
    activity: {},
    topics: {},
    cards: {},
    mistakes: [],
    missions: {},
    challenges: {},
    achievements: {},
    customTopics: [],
    imports: [],
    tutor: [],
    settings: { reduceMotion: false, timer: true, sound: false },
    seen: { welcome: false },
  };
}

export const store = {
  accounts: { profiles: [], activeId: null },
  state: null,
  ready: false,
};

export function activeProfile() {
  return store.accounts.profiles.find((p) => p.id === store.accounts.activeId) ?? null;
}

export function listProfiles() {
  return store.accounts.profiles;
}

export function initStore() {
  const accounts = readLocal(ACCOUNTS_KEY, null);
  store.accounts = accounts ?? { profiles: [], activeId: null };
  let migrated = false;
  for (const profile of store.accounts.profiles) {
    if (!profile.examBoards || typeof profile.examBoards !== 'object') {
      profile.examBoards = {};
      migrated = true;
    }
  }
  if (migrated) writeLocal(ACCOUNTS_KEY, store.accounts);
  if (store.accounts.activeId) {
    store.state = loadState(store.accounts.activeId);
  }
  store.ready = true;
  return Boolean(store.state);
}

export function createProfile({ name, year, accent = 'violet', subjects = [], examBoards = {} }) {
  const profile = {
    id: uid('profile'),
    name: String(name || 'Learner').trim().slice(0, 40),
    year: Number(year) || 10,
    accent,
    subjects,
    examBoards: examBoards && typeof examBoards === 'object' ? examBoards : {},
    createdAt: new Date().toISOString(),
  };
  store.accounts.profiles.push(profile);
  store.accounts.activeId = profile.id;
  writeLocal(ACCOUNTS_KEY, store.accounts);
  store.state = defaultState(profile.id);
  persist();
  return profile;
}

function loadState(id) {
  const raw = readLocal(`${STATE_PREFIX}${id}`, null);
  if (!raw) return defaultState(id);
  return migrate(raw, id);
}

function migrate(raw, id) {
  const base = defaultState(id);
  const merged = {
    ...base,
    ...raw,
    profileId: id,
    version: SCHEMA,
    streak: { ...base.streak, ...(raw.streak ?? {}) },
    settings: { ...base.settings, ...(raw.settings ?? {}) },
    seen: { ...base.seen, ...(raw.seen ?? {}) },
  };
  for (const [topicId, topicState] of Object.entries(raw.topics ?? {})) {
    const next = {
      ...defaultTopicState(),
      ...topicState,
      lesson: { ...defaultTopicState().lesson, ...(topicState.lesson ?? {}) },
    };
    // Older saves kept the marked attempt in `examAttempts`. Fold it into `exams`.
    if (next.examAttempts?.length) {
      for (const attempt of next.examAttempts) {
        const existing = next.exams.find((e) => e.at === attempt.at)
          ?? next.exams.find((e) => !e.answers && Math.abs(new Date(e.at) - new Date(attempt.at)) < 5000);
        if (existing) {
          existing.answers ??= attempt.answers;
          existing.seconds ??= attempt.seconds;
        } else {
          next.exams.push({ ...attempt, questions: attempt.questions ?? 1 });
        }
      }
    }
    // Last-minute checks are self-reported, so older entries must not count as retention evidence.
    for (const item of next.recall ?? []) {
      if (item.kind === 'lastminute') item.selfReport = true;
    }
    delete next.examAttempts;
    delete next.examResults;
    merged.topics[topicId] = next;
  }
  return merged;
}

export function switchProfile(id) {
  if (!store.accounts.profiles.some((p) => p.id === id)) return false;
  persist();
  store.accounts.activeId = id;
  writeLocal(ACCOUNTS_KEY, store.accounts);
  store.state = loadState(id);
  emit('profile', activeProfile());
  return true;
}

export function updateProfile(patch) {
  const profile = activeProfile();
  if (!profile) return;
  Object.assign(profile, patch);
  if (store.state) store.state.profileId = profile.id;
  writeLocal(ACCOUNTS_KEY, store.accounts);
  persist();
  emit('profile', profile);
}

export function deleteActiveProfile() {
  const id = store.accounts.activeId;
  store.accounts.profiles = store.accounts.profiles.filter((p) => p.id !== id);
  try { localStorage.removeItem(`${STATE_PREFIX}${id}`); } catch { /* ignore */ }
  store.accounts.activeId = store.accounts.profiles[0]?.id ?? null;
  writeLocal(ACCOUNTS_KEY, store.accounts);
  store.state = store.accounts.activeId ? loadState(store.accounts.activeId) : null;
  emit('profile', activeProfile());
}

export function persist() {
  if (!store.state) return false;
  store.state.updatedAt = new Date().toISOString();
  return writeLocal(`${STATE_PREFIX}${store.state.profileId}`, store.state);
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function emit(type, payload) {
  for (const fn of listeners) {
    try { fn(type, payload); } catch { /* a broken listener must not stop the app */ }
  }
}

export function ensureTopic(id) {
  if (!store.state.topics[id]) store.state.topics[id] = defaultTopicState();
  return store.state.topics[id];
}

export function topicState(id) {
  return store.state.topics[id] ?? defaultTopicState();
}

export function logActivity({ topic = null, xp = 0, sections = 0, cards = 0, questions = 0, marks = 0, minutes = 0, returns = 0, lastMinute = 0, actions = 1 } = {}) {
  const state = store.state;
  const key = dayKey();
  const day = state.activity[key] ?? {
    xp: 0, actions: 0, sections: 0, cards: 0, questions: 0, marks: 0, minutes: 0, returns: 0, lastMinute: 0, topics: [],
  };
  day.xp += xp;
  day.actions += actions;
  day.sections += sections;
  day.cards += cards;
  day.questions += questions;
  day.marks += marks;
  day.minutes += minutes;
  day.returns += returns;
  day.lastMinute += lastMinute;
  if (topic && !day.topics.includes(topic)) day.topics.push(topic);
  state.activity[key] = day;
  state.xp += xp;
  const before = levelInfo(state.xp - xp).level;
  const after = levelInfo(state.xp).level;
  state.streak = touchStreak(state.streak, key);
  if (after > before) emit('level', levelInfo(state.xp));
  return day;
}

export function grantXp(amount, { topic = null, label = null, announce = false } = {}) {
  if (!store.state || !Number.isFinite(amount) || amount <= 0) return;
  logActivity({ topic, xp: amount });
  if (announce) emit('xp', { amount, label });
  commit();
}

export function claimMission(id, xp = XP.mission) {
  const key = dayKey();
  const entry = store.state.missions[key] ?? { claimed: [] };
  if (entry.claimed.includes(id)) return false;
  entry.claimed.push(id);
  store.state.missions[key] = entry;
  grantXp(xp, { announce: true, label: 'Mission complete' });
  return true;
}

export function claimChallenge(week, xp = 100) {
  const entry = store.state.challenges[week] ?? {};
  if (entry.claimed) return false;
  entry.claimed = true;
  store.state.challenges[week] = entry;
  grantXp(xp, { announce: true, label: 'Weekly challenge complete' });
  return true;
}

export function derivedStatus() {
  const topics = allTopics(store.state);
  const byId = new Map(topics.map((t) => [t.id, t]));
  const statusByTopic = new Map();
  for (const topic of topics) {
    const ts = store.state.topics[topic.id] ?? defaultTopicState();
    statusByTopic.set(topic.id, computeMastery(topic, ts, new Date()));
  }
  return {
    topics,
    topicById: byId,
    mastery: statusByTopic,
    statusOf: (ts) => {
      const fake = {
        id: 'achievement-probe',
        sections: Object.keys(ts.lesson?.sections ?? {}).map((id) => ({ id })),
      };
      return computeMastery(fake, ts, new Date()).status;
    },
  };
}

export function evaluateAchievements() {
  if (!store.state) return [];
  const derived = derivedStatus();
  const { unlocked, fresh } = syncAchievements(store.state, derived);
  store.state.achievements = unlocked;
  if (fresh.length) {
    logActivity({ xp: fresh.length * XP.achievement, actions: 0 });
    for (const achievement of fresh) emit('achievement', achievement);
  }
  return fresh;
}

export function commit() {
  const fresh = evaluateAchievements();
  persist();
  emit('change', store.state);
  return fresh;
}

export function mutate(fn) {
  if (!store.state) return undefined;
  const result = fn(store.state);
  commit();
  return result;
}

export function masteryOf(topic) {
  if (!store.state || !topic) return computeMastery(topic ?? { sections: [] }, defaultTopicState());
  return computeMastery(topic, topicState(topic.id), new Date());
}

export function exportData() {
  return JSON.stringify({
    app: 'REVIX',
    schema: SCHEMA,
    exportedAt: new Date().toISOString(),
    profile: activeProfile(),
    state: store.state,
  }, null, 2);
}

export function importData(json, { replace = false } = {}) {
  let parsed;
  try {
    parsed = JSON.parse(json);
  } catch {
    return { ok: false, error: 'That file is not valid JSON.' };
  }
  if (!parsed?.state || parsed.app !== 'REVIX') {
    return { ok: false, error: 'That is not a REVIX progress file.' };
  }
  if (replace && store.state) {
    const keepId = store.state.profileId;
    store.state = migrate({ ...parsed.state, profileId: keepId }, keepId);
  } else if (store.state) {
    mergeInto(store.state, parsed.state);
  }
  if (parsed.profile && typeof parsed.profile === 'object') {
    const validSubjects = new Set(SUBJECTS.map((s) => s.id));
    const profilePatch = {};
    if (parsed.profile.year === 10 || parsed.profile.year === 11) profilePatch.year = parsed.profile.year;
    if (Array.isArray(parsed.profile.subjects)) {
      profilePatch.subjects = parsed.profile.subjects.filter((id) => validSubjects.has(id));
    }
    if (parsed.profile.examBoards && typeof parsed.profile.examBoards === 'object' && !Array.isArray(parsed.profile.examBoards)) {
      profilePatch.examBoards = Object.fromEntries(
        Object.entries(parsed.profile.examBoards).filter(([subjectId, boardId]) => validSubjects.has(subjectId) && typeof boardId === 'string' && boardId),
      );
    }
    if (Object.keys(profilePatch).length) updateProfile(profilePatch);
  }
  commit();
  return { ok: true };
}

function mergeInto(target, source) {
  target.xp = Math.max(target.xp ?? 0, source.xp ?? 0);
  target.activity = mergeDays(target.activity, source.activity);
  target.cards = { ...(source.cards ?? {}), ...(target.cards ?? {}) };
  for (const [id, ts] of Object.entries(source.topics ?? {})) {
    if (!target.topics[id]) {
      target.topics[id] = ts;
      continue;
    }
    const mine = target.topics[id];
    for (const key of ['skills', 'exams', 'recall']) {
      const seen = new Set((mine[key] ?? []).map((x) => x.at ?? x.id));
      for (const item of ts[key] ?? []) {
        if (!seen.has(item.at ?? item.id)) (mine[key] ??= []).push(item);
      }
    }
    if (ts.lesson?.completedAt && !mine.lesson?.completedAt) mine.lesson = ts.lesson;
    else {
      mine.lesson.sections = { ...(ts.lesson?.sections ?? {}), ...(mine.lesson?.sections ?? {}) };
      mine.lesson.marked = [...new Set([...(mine.lesson?.marked ?? []), ...(ts.lesson?.marked ?? [])])];
    }
  }
  target.achievements = { ...(source.achievements ?? {}), ...(target.achievements ?? {}) };
  target.mistakes = mergeById(target.mistakes, source.mistakes);
  target.customTopics = mergeById(target.customTopics, source.customTopics);
}

function mergeDays(a = {}, b = {}) {
  const out = { ...b, ...a };
  for (const [key, day] of Object.entries(b)) {
    if (!a[key]) continue;
    out[key] = {
      ...day,
      ...a[key],
      xp: Math.max(a[key].xp ?? 0, day.xp ?? 0),
      topics: [...new Set([...(a[key].topics ?? []), ...(day.topics ?? [])])],
    };
  }
  return out;
}

function mergeById(a = [], b = []) {
  const map = new Map();
  for (const item of [...(b ?? []), ...(a ?? [])]) {
    const key = item.id ?? `${item.questionId}-${item.at}`;
    map.set(key, { ...map.get(key), ...item });
  }
  return [...map.values()];
}

export function resetProgress() {
  if (!store.state) return;
  const id = store.state.profileId;
  store.state = defaultState(id);
  persist();
  emit('change', store.state);
}

export function recordMistake({ topicId, questionId, section, prompt, answer, result, source }) {
  if (!store.state) return;
  const existing = store.state.mistakes.find((m) => m.questionId === questionId && !m.resolved);
  if (existing) {
    existing.lastAt = new Date().toISOString();
    existing.attempts = (existing.attempts ?? 1) + 1;
    return existing;
  }
  const mistake = {
    id: uid('m'),
    topicId,
    questionId,
    section: section ?? null,
    prompt: prompt ?? '',
    answer: answer ?? '',
    awarded: result?.awarded ?? 0,
    max: result?.max ?? 1,
    at: new Date().toISOString(),
    lastAt: new Date().toISOString(),
    attempts: 1,
    resolved: false,
    source: source ?? 'skills',
  };
  store.state.mistakes.unshift(mistake);
  store.state.mistakes = store.state.mistakes.slice(0, 200);
  return mistake;
}

export function resolveMistake(id) {
  const m = store.state?.mistakes?.find((x) => x.id === id);
  if (m) m.resolved = true;
}
