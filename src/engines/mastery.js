/**
 * REVIX mastery engine
 * --------------------
 * Mastery is evidence, not attendance. Opening a topic, finishing a lesson or
 * getting one question right can never award it.
 *
 * Gates for MASTERED:
 *   1. Lesson finished.
 *   2. Skills Check best score >= 80%.
 *   3. Exam practice best score >= 70%.
 *   4. A recall review, at least 3 days after the Skills Check, scored >= 70%.
 */

export const STATUS_META = {
  'not-started': {
    label: 'Not started',
    order: 0,
    blurb: 'No evidence yet. Start with the lesson.',
    studentLine: 'Ready when you are.',
  },
  learning: {
    label: 'Learning',
    order: 1,
    blurb: 'Building the first understanding of the topic.',
    studentLine: 'You are learning this now.',
  },
  developing: {
    label: 'Developing',
    order: 2,
    blurb: 'Lesson done. Some knowledge gaps remain.',
    studentLine: 'Good start. A few gaps to close.',
  },
  'nearly-mastered': {
    label: 'Nearly mastered',
    order: 3,
    blurb: 'Strong understanding. More practice or retention evidence needed.',
    studentLine: 'You are close. A little more evidence.',
  },
  mastered: {
    label: 'Mastered',
    order: 4,
    blurb: 'Consistent, applied and recalled later.',
    studentLine: 'You can apply this and remember it.',
  },
};

export const STATUS_ORDER = ['not-started', 'learning', 'developing', 'nearly-mastered', 'mastered'];

export function statusMeta(status) {
  return STATUS_META[status] ?? STATUS_META['not-started'];
}

const DAY = 86400000;

function at(value) {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

function bestOf(list) {
  if (!list?.length) return null;
  return list.reduce((best, item) => (item.pct > best.pct ? item : best), list[0]);
}

function distinctDays(dates) {
  const set = new Set();
  for (const value of dates) {
    const d = at(value);
    if (d) set.add(d.toISOString().slice(0, 10));
  }
  return set.size;
}

export function computeMastery(topic, state = {}, now = new Date()) {
  const lesson = state.lesson ?? {};
  const skills = Array.isArray(state.skills) ? state.skills : [];
  const exams = Array.isArray(state.exams) ? state.exams : [];
  const recall = Array.isArray(state.recall) ? state.recall : [];
  // Self-reported checks (last-minute "I said it") are not retention evidence.
  const recallEvidence = recall.filter((r) => !r.selfReport);

  const sectionIds = (topic?.sections ?? []).map((s) => s.id);
  const doneSections = sectionIds.filter((id) => lesson.sections?.[id]);
  const lessonDone = Boolean(lesson.completedAt);
  const bestSkills = bestOf(skills);
  const bestExam = bestOf(exams);

  const started = Boolean(lesson.startedAt || lessonDone || skills.length || exams.length || recall.length);

  const skillsAt = bestSkills?.at ? new Date(bestSkills.at) : null;
  const laterRecalls = recallEvidence.filter((r) => {
    const rAt = at(r.at);
    if (!rAt) return false;
    if (!skillsAt) return false;
    return rAt.getTime() - skillsAt.getTime() >= 3 * DAY;
  });
  const laterSuccess = laterRecalls.some((r) => r.pct >= 70);
  const recentRecalls = [...recallEvidence].sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 3);
  const retentionPct = recentRecalls.length
    ? Math.round(recentRecalls.reduce((sum, r) => sum + (r.pct ?? 0), 0) / recentRecalls.length)
    : 0;

  const activityDates = [
    lesson.startedAt,
    lesson.completedAt,
    ...skills.map((s) => s.at),
    ...exams.map((e) => e.at),
    ...recall.map((r) => r.at),
  ].filter(Boolean);
  const activeDays = distinctDays(activityDates);

  const lessonScore = lessonDone ? 1 : doneSections.length / Math.max(1, sectionIds.length);
  const skillsScore = bestSkills ? bestSkills.pct / 100 : 0;
  const examScore = bestExam ? bestExam.pct / 100 : 0;
  const retentionScore = retentionPct / 100;
  const consistencyScore = Math.min(1, activeDays / 4);

  const parts = {
    lesson: { pct: Math.round(lessonScore * 100), weight: 15, points: lessonScore * 15, label: 'Lesson' },
    skills: { pct: bestSkills?.pct ?? 0, weight: 30, points: skillsScore * 30, label: 'Skills Check' },
    exam: { pct: bestExam?.pct ?? 0, weight: 25, points: examScore * 25, label: 'Exam practice' },
    retention: { pct: retentionPct, weight: 20, points: retentionScore * 20, label: 'Retention' },
    consistency: { pct: Math.round(consistencyScore * 100), weight: 10, points: consistencyScore * 10, label: 'Consistency' },
  };

  const score = Math.round(Object.values(parts).reduce((sum, p) => sum + p.points, 0));

  const gates = [
    {
      id: 'lesson',
      label: 'Finish the lesson',
      met: lessonDone,
      detail: lessonDone
        ? 'Complete'
        : `${doneSections.length} of ${sectionIds.length || '—'} sections`,
    },
    {
      id: 'skills',
      label: 'Score 80% or more on the Skills Check',
      met: Boolean(bestSkills && bestSkills.pct >= 80),
      detail: bestSkills ? `Best: ${bestSkills.pct}%` : 'Not attempted yet',
    },
    {
      id: 'exam',
      label: 'Score 70% or more in exam practice',
      met: Boolean(bestExam && bestExam.pct >= 70),
      detail: bestExam ? `Best: ${bestExam.pct}%` : 'Not attempted yet',
    },
    {
      id: 'retention',
      label: 'Recall it correctly in a review at least 3 days later',
      met: laterSuccess,
      detail: laterSuccess
        ? 'Remembered later'
        : laterRecalls.length
          ? 'A later review did not reach 70%'
          : 'Due after your next review',
    },
  ];

  let status = 'not-started';
  let regressed = false;

  if (started) {
    if (!lessonDone) status = 'learning';
    else if (!bestSkills || bestSkills.pct < 70) status = 'developing';
    else {
      const examWeak = bestExam && bestExam.pct < 50;
      if (examWeak) status = 'developing';
      else if (gates.every((g) => g.met)) {
        // A failed later recall sends a mastered topic back for practice.
        const afterMastery = [...recallEvidence]
          .filter((r) => at(r.at) && exams.length && at(r.at) > at(bestExam.at ?? 0))
          .sort((a, b) => new Date(b.at) - new Date(a.at))[0];
        if (afterMastery && afterMastery.pct < 50) {
          status = 'nearly-mastered';
          regressed = true;
        } else {
          status = 'mastered';
          const lastEvidence = Math.max(
            ...[lesson.completedAt, bestSkills?.at, bestExam?.at, ...recall.map((r) => r.at)]
              .filter(Boolean)
              .map((v) => new Date(v).getTime()),
          );
          if (Number.isFinite(lastEvidence) && now.getTime() - lastEvidence > 21 * DAY) {
            regressed = true;
          }
        }
      } else {
        status = 'nearly-mastered';
      }
    }
  }

  const lastActivityAt = activityDates.sort((a, b) => new Date(b) - new Date(a))[0] ?? null;

  return {
    status,
    score,
    parts,
    gates,
    regressed,
    needsRefresh: status === 'mastered' && regressed,
    lastActivityAt,
    evidence: {
      lessonDone,
      doneSections: doneSections.length,
      totalSections: sectionIds.length,
      skillsAttempts: skills.length,
      bestSkillsPct: bestSkills?.pct ?? null,
      examAttempts: exams.length,
      bestExamPct: bestExam?.pct ?? null,
      recallReviews: recall.length,
      retentionPct,
      activeDays,
      laterSuccess,
    },
    nextStep: nextStepFor({ status, lessonDone, bestSkills, bestExam, laterSuccess }),
  };
}

function nextStepFor({ status, lessonDone, bestSkills, bestExam, laterSuccess }) {
  if (status === 'not-started') return { id: 'lesson', label: 'Start the lesson' };
  if (!lessonDone) return { id: 'lesson', label: 'Continue the lesson' };
  if (!bestSkills) return { id: 'skills', label: 'Take the Skills Check' };
  if (bestSkills.pct < 80) return { id: 'skills', label: 'Improve your Skills Check' };
  if (!bestExam) return { id: 'exam', label: 'Try exam practice' };
  if (bestExam.pct < 70) return { id: 'exam', label: 'Build exam confidence' };
  if (!laterSuccess) return { id: 'review', label: 'Review to prove retention' };
  return { id: 'review', label: 'Keep it fresh' };
}

export function masteryDistribution(items) {
  const counts = Object.fromEntries(STATUS_ORDER.map((s) => [s, 0]));
  for (const item of items) counts[item.status ?? 'not-started'] += 1;
  return counts;
}

export function averageScore(items) {
  const scored = items.filter((i) => i.status !== 'not-started');
  if (!scored.length) return 0;
  return Math.round(scored.reduce((sum, i) => sum + (i.score ?? 0), 0) / scored.length);
}
