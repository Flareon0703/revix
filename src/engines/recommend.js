/**
 * REVIX recommendation engine
 * ---------------------------
 * Every recommendation carries a reason built from the student's own evidence.
 * No random "suggested for you" boxes.
 */

import { computeMastery } from './mastery.js';
import { isDue } from './srs.js';

const DAY = 86400000;

function daysSince(iso, now) {
  if (!iso) return null;
  return Math.floor((now.getTime() - new Date(iso).getTime()) / DAY);
}

function readableDays(days) {
  if (days == null) return 'earlier';
  if (days <= 0) return 'today';
  if (days === 1) return 'yesterday';
  return `${days} days ago`;
}

/**
 * @param {object} state
 * @param {Array} topics  full topic objects
 * @param {{ now?: Date, limit?: number }} opts
 */
export function recommendNext(state, topics, opts = {}) {
  // Topic map and imported outlines have no lesson to continue or check yet.
  topics = topics.filter((t) => !t.outline);
  const now = opts.now ?? new Date();
  const limit = opts.limit ?? 4;
  const out = [];
  const topicState = state.topics ?? {};

  const studied = topics
    .map((topic) => ({ topic, ts: topicState[topic.id] ?? {}, mastery: computeMastery(topic, topicState[topic.id] ?? {}, now) }))
    .filter((x) => x.mastery.status !== 'not-started');

  // 1. Lesson in progress — finish what you started.
  for (const item of studied) {
    const lesson = item.ts.lesson;
    if (lesson?.startedAt && !lesson.completedAt) {
      const sections = item.topic.sections ?? [];
      const nextIndex = sections.findIndex((s) => !lesson.sections?.[s.id]);
      out.push({
        id: `continue-${item.topic.id}`,
        kind: 'continue',
        topicId: item.topic.id,
        subject: item.topic.subject,
        title: `Continue: ${item.topic.title}`,
        action: 'Continue lesson',
        href: `#/learn/${item.topic.id}/${Math.max(0, nextIndex)}`,
        why: `You started this ${readableDays(daysSince(lesson.startedAt, now))} and stopped part-way. Finishing it now keeps the learning connected.`,
        icon: 'play',
        priority: 96,
      });
      break;
    }
  }

  // 2. Due spaced reviews.
  const dueTopics = studied
    .filter((item) => {
      const cards = state.cards ?? {};
      const ids = (item.topic.flashcards ?? []).map((c) => c.id);
      return ids.some((id) => cards[id] && isDue(cards[id], now));
    })
    .sort((a, b) => {
      const scoreA = (a.mastery.status === 'mastered' ? 20 : 0) - a.mastery.score * 0.2;
      const scoreB = (b.mastery.status === 'mastered' ? 20 : 0) - b.mastery.score * 0.2;
      return scoreB - scoreA;
    });

  if (dueTopics.length) {
    const item = dueTopics[0];
    out.push({
      id: `review-${item.topic.id}`,
      kind: 'review',
      topicId: item.topic.id,
      subject: item.topic.subject,
      title: `Review: ${item.topic.title}`,
      action: 'Start review',
      href: `#/revise/quickfire/${item.topic.id}`,
      why: `You learned this ${readableDays(daysSince(item.mastery.lastActivityAt, now))}. A short marked review now is the best way to keep it in memory.`,
      icon: 'bolt',
      priority: 90,
    });
  }

  // 3. Skills check missing or weak.
  for (const item of studied) {
    if (item.mastery.status === 'learning') break;
    const best = item.mastery.evidence.bestSkillsPct;
    if (item.mastery.evidence.lessonDone && (best == null || best < 80)) {
      out.push({
        id: `skills-${item.topic.id}`,
        kind: 'skills',
        topicId: item.topic.id,
        subject: item.topic.subject,
        title: best == null ? `Check: ${item.topic.title}` : `Improve: ${item.topic.title}`,
        action: best == null ? 'Take Skills Check' : 'Retake Skills Check',
        href: `#/check/${item.topic.id}`,
        why: best == null
          ? `You finished the lesson ${readableDays(daysSince(item.ts.lesson?.completedAt, now))} but have not tested your understanding yet.`
          : `Your best Skills Check is ${best}%. Mastery needs 80%, and the gaps are visible in your results.`,
        icon: 'target',
        priority: 85,
      });
      break;
    }
  }

  // 4. Exam practice missing or weak.
  for (const item of studied) {
    if (item.mastery.evidence.lessonDone && (item.mastery.evidence.bestSkillsPct ?? 0) >= 70
      && (item.mastery.evidence.bestExamPct == null || item.mastery.evidence.bestExamPct < 70)) {
      out.push({
        id: `exam-${item.topic.id}`,
        kind: 'exam',
        topicId: item.topic.id,
        subject: item.topic.subject,
        title: `Exam practice: ${item.topic.title}`,
        action: 'Practise exam questions',
        href: `#/exam/${item.topic.id}`,
        why: item.mastery.evidence.bestExamPct == null
          ? 'Your skills check shows understanding. Exam questions test whether you can apply it under pressure.'
          : `Your exam best is ${item.mastery.evidence.bestExamPct}%. The command words are where marks are being lost.`,
        icon: 'exam',
        priority: 78,
      });
      break;
    }
  }

  // 5. Weakest subject with a study history: recommend its next topic.
  const bySubject = new Map();
  for (const item of studied) {
    const list = bySubject.get(item.topic.subject) ?? [];
    list.push(item);
    bySubject.set(item.topic.subject, list);
  }
  const weakest = [...bySubject.entries()]
    .map(([subject, items]) => ({
      subject,
      avg: items.reduce((s, i) => s + i.mastery.score, 0) / items.length,
      items,
    }))
    .sort((a, b) => a.avg - b.avg)[0];

  if (weakest) {
    const next = nextUnstartedTopic(topics, state, weakest.subject, now);
    if (next) {
      out.push({
        id: `new-${next.id}`,
        kind: 'learn',
        topicId: next.id,
        subject: next.subject,
        title: `Start: ${next.title}`,
        action: 'Open lesson',
        href: `#/topic/${next.id}`,
        why: `${labelForSubject(topics, weakest.subject)} needs the most attention right now (average mastery ${Math.round(weakest.avg)}%). This is the next topic in that subject.`,
        icon: 'book',
        priority: 60,
      });
    }
  }

  // 6. Anything at all unstarted in a chosen subject.
  const unstarted = topics.filter((t) => !topicState[t.id]?.lesson?.startedAt && !(topicState[t.id]?.skills ?? []).length);
  if (unstarted.length) {
    const next = unstarted[0];
    out.push({
      id: `first-${next.id}`,
      kind: 'learn',
      topicId: next.id,
      subject: next.subject,
      title: `Start: ${next.title}`,
      action: 'Open lesson',
      href: `#/topic/${next.id}`,
      why: 'A new topic widens your coverage. Learn it once, then let REVIX schedule the reviews.',
      icon: 'book',
      priority: 40,
    });
  }

  // 7. Mistakes waiting.
  const mistakes = (state.mistakes ?? []).filter((m) => !m.resolved);
  if (mistakes.length >= 3) {
    out.push({
      id: 'mistakes',
      kind: 'mistakes',
      topicId: mistakes[0].topicId,
      subject: topicIdToSubject(topics, mistakes[0].topicId),
      title: `${mistakes.length} answers to fix`,
      action: 'Review mistakes',
      href: '#/revise/mistakes',
      why: 'Fixing errors you have already made is one of the fastest ways to gain marks.',
      icon: 'fix',
      priority: 70,
    });
  }

  const seen = new Set();
  return out
    .sort((a, b) => b.priority - a.priority)
    .filter((r) => {
      if (seen.has(r.kind)) return false;
      seen.add(r.kind);
      return true;
    })
    .slice(0, limit);
}

function topicIdToSubject(topics, id) {
  return topics.find((t) => t.id === id)?.subject ?? null;
}

function labelForSubject(topics, subject) {
  const found = topics.find((t) => t.subject === subject);
  return found?.subjectName ?? subject;
}

export function nextUnstartedTopic(topics, state, subject, now = new Date()) {
  const pool = topics.filter((t) => !t.outline && (!subject || t.subject === subject));
  const candidates = pool.filter((t) => {
    const ts = state.topics?.[t.id];
    return !ts?.lesson?.startedAt && !(ts?.skills ?? []).length;
  });
  // Respect prerequisites when we can.
  const ready = candidates.filter((t) => {
    if (!t.prerequisites?.length) return true;
    return t.prerequisites.every((id) => {
      const ts = state.topics?.[id];
      return ts?.lesson?.completedAt && (ts?.skills ?? []).some((s) => s.pct >= 60);
    });
  });
  const pick = ready[0] ?? candidates[0];
  return pick ?? null;
}

export function explainWhy(recommendation) {
  return recommendation?.why ?? 'Recommended from your recent activity.';
}
