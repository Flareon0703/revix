/**
 * REVIX spaced repetition
 * -----------------------
 * A gentle SM-2 variant. Difficult cards come back sooner. Easy cards wait
 * longer. Nothing is ever "failed": a low-confidence review simply schedules
 * the card again soon.
 */

export const RATINGS = ['again', 'hard', 'good', 'easy'];

const MIN_EASE = 1.3;
const MAX_EASE = 2.9;
const MAX_INTERVAL = 240;
const DAY = 86400000;

export function createCard(id, now = new Date(), extra = {}) {
  return {
    id,
    ease: 2.3,
    interval: 0,
    reps: 0,
    lapses: 0,
    due: now.toISOString(),
    lastSeen: null,
    lastRating: null,
    ...extra,
  };
}

export function rateCard(card, rating, now = new Date()) {
  const base = card ?? createCard('unknown', now);
  let ease = base.ease ?? 2.3;
  let interval = base.interval ?? 0;
  let reps = base.reps ?? 0;
  let lapses = base.lapses ?? 0;

  if (rating === 'again') {
    ease = Math.max(MIN_EASE, ease - 0.2);
    interval = 0;
    lapses += 1;
  } else if (rating === 'hard') {
    ease = Math.max(MIN_EASE, ease - 0.12);
    interval = reps === 0 ? 1 : Math.max(1, interval * 1.25);
    reps += 1;
  } else if (rating === 'easy') {
    ease = Math.min(MAX_EASE, ease + 0.12);
    interval = reps === 0 ? 2 : reps === 1 ? 6 : Math.max(2, interval * ease * 1.28);
    reps += 1;
  } else {
    interval = reps === 0 ? 1 : reps === 1 ? 3 : Math.max(1, interval * ease);
    reps += 1;
  }

  interval = Math.min(MAX_INTERVAL, Math.round(interval));
  const due = new Date(now.getTime() + (rating === 'again' ? 10 * 60000 : interval * DAY));

  return {
    ...base,
    ease: Math.round(ease * 100) / 100,
    interval,
    reps,
    lapses,
    due: due.toISOString(),
    lastSeen: now.toISOString(),
    lastRating: rating,
  };
}

export function isDue(card, now = new Date()) {
  if (!card?.due) return true;
  return new Date(card.due).getTime() <= now.getTime();
}

export function dueCount(cards, now = new Date()) {
  return cards.filter((c) => isDue(c, now)).length;
}

export function intervalLabel(days) {
  if (days == null) return 'new';
  if (days <= 0) return 'now';
  if (days === 1) return '1 day';
  if (days < 30) return `${days} days`;
  if (days < 60) return '1 month';
  return `${Math.round(days / 30)} months`;
}

/** Build a review queue: due first, then new, hardest first. */
export function buildQueue(cards, { now = new Date(), limit = 20, includeNew = true } = {}) {
  const due = cards
    .filter((c) => c.reps > 0 && isDue(c, now))
    .sort((a, b) => {
      const ea = (a.lapses ?? 0) - (a.ease ?? 2.3);
      const eb = (b.lapses ?? 0) - (b.ease ?? 2.3);
      return eb - ea;
    });
  const fresh = includeNew ? cards.filter((c) => !c.reps) : [];
  const future = cards
    .filter((c) => c.reps > 0 && !isDue(c, now))
    .sort((a, b) => new Date(a.due) - new Date(b.due));
  return [...due, ...fresh, ...future].slice(0, limit);
}

export function nextDue(cards, now = new Date()) {
  const upcoming = cards
    .map((c) => new Date(c.due).getTime())
    .filter((t) => Number.isFinite(t) && t > now.getTime());
  if (!upcoming.length) return null;
  return new Date(Math.min(...upcoming));
}

export function dueLabel(date, now = new Date()) {
  if (!date) return 'No reviews scheduled';
  const diff = new Date(date).getTime() - now.getTime();
  const days = Math.ceil(diff / DAY);
  if (days <= 0) return 'Due now';
  if (days === 1) return 'Due tomorrow';
  return `Due in ${days} days`;
}

export function retentionEstimate(cards) {
  if (!cards.length) return null;
  const mature = cards.filter((c) => c.reps >= 2);
  if (!mature.length) return null;
  const strength = mature.reduce((sum, c) => {
    const base = c.lastRating === 'easy' ? 1 : c.lastRating === 'good' ? 0.85 : c.lastRating === 'hard' ? 0.6 : 0.35;
    return sum + base;
  }, 0) / mature.length;
  return Math.round(strength * 100);
}
