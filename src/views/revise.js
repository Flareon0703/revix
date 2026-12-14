import {
  esc, icon, ring, progressBar, masteryPill, pageHead, emptyState, subjectIcon, rerender, plural,
} from '../ui.js';
import {
  store, topicState, ensureTopic, mutate, grantXp, logActivity, recordMistake, resolveMistake,
} from '../store.js';
import { allTopics, topicById, subjectById } from '../curriculum.js';
import { createCard, rateCard, intervalLabel, buildQueue, isDue } from '../engines/srs.js';
import { computeMastery } from '../engines/mastery.js';
import { markQuestion, maxMarks } from '../engines/marking.js';
import { renderAnswer, readAnswer, bindAnswerInput, renderResult, labelForType } from './question.js';

const flash = { key: null, ids: [], index: 0, flipped: false, reviewed: 0 };
const qf = { questions: [], index: 0, score: 0, answered: 0, timeLeft: 60, timer: null, active: false, stats: {}, saved: false };
const mix = { questions: [], submitted: false, results: null };

/* ---------------- hub ---------------- */

export function renderHub() {
  const state = store.state;
  const topics = allTopics(state).filter((t) => !t.outline);
  const studied = topics.filter((t) => masteryOf(t).status !== 'not-started');
  const dueTopics = [];
  for (const topic of topics) {
    const cards = topic.flashcards.map((c) => state.cards?.[c.id]).filter(Boolean);
    const due = cards.filter((c) => isDue(c)).length;
    if (due) dueTopics.push({ topic, due });
  }
  const mistakes = (state.mistakes ?? []).filter((m) => !m.resolved);
  const lastMinuteReady = studied.length > 0;

  const cards = [
    { title: 'Flashcards', desc: 'Flip, rate your confidence, and let REVIX schedule the next review.', icon: 'layers', tone: 'brand', href: '#/revise/flashcards', meta: studied.length ? `${dueTopics.reduce((s, d) => s + d.due, 0)} cards due` : 'Study a topic first', available: studied.length > 0 },
    { title: 'Quick-fire recall', desc: 'Sixty seconds of fast questions from topics you have studied.', icon: 'bolt', tone: 'amber', href: '#/revise/quickfire', meta: studied.length ? `${plural(studied.length, 'topic')} in the pool` : 'Study a topic first', available: studied.length > 0 },
    { title: 'Topic quizzes', desc: 'A full Skills Check for one topic, with detailed mark-scheme feedback.', icon: 'target', tone: 'blue', href: '#/subjects', meta: 'Choose a topic', available: true },
    { title: 'Mixed revision', desc: 'Questions from several topics, chosen from your weakest evidence.', icon: 'refresh', tone: 'teal', href: '#/revise/mixed', meta: studied.length ? 'Builds a session for you' : 'Study a topic first', available: studied.length > 0 },
    { title: 'Exam practice', desc: 'GCSE-style questions, mark allocations and a model answer for every question.', icon: 'exam', tone: 'coral', href: '#/subjects', meta: 'Choose a topic', available: true },
    { title: 'Mistake review', desc: 'The exact questions you got wrong, ready to fix properly.', icon: 'fix', tone: 'pink', href: '#/revise/mistakes', meta: `${mistakes.length} to fix`, available: mistakes.length > 0 },
    { title: 'Last-minute revision', desc: 'A one-page summary and five quick checks for a topic you need now.', icon: 'timer', tone: 'amber', href: '#/revise/lastminute', meta: lastMinuteReady ? 'Ready' : 'Study a topic first', available: lastMinuteReady },
  ];

  return `
  ${pageHead('Revision', 'Revision hub', 'Short, active sessions that feed your mastery evidence. No passive re-reading.', '')}
  <div class="mode-grid">
    ${cards.map((c) => c.available
      ? `<a class="mode-card mode-card--${c.tone}" href="${c.href}">
          <span class="mode-card__icon">${icon(c.icon)}</span>
          <h3>${esc(c.title)}</h3>
          <p>${esc(c.desc)}</p>
          <span class="mode-card__meta">${esc(c.meta)}</span>
        </a>`
      : `<div class="mode-card mode-card--${c.tone}" style="opacity:.55">
          <span class="mode-card__icon">${icon(c.icon)}</span>
          <h3>${esc(c.title)}</h3>
          <p>${esc(c.desc)}</p>
          <span class="mode-card__meta">${esc(c.meta)}</span>
        </div>`).join('')}
  </div>

  <div class="grid grid--2" style="margin-top:20px">
    <section class="card">
      <div class="card__head"><div><div class="card__title">Due today</div><div class="card__sub">${dueTopics.length ? 'Reviews keep knowledge alive' : 'Nothing due. That is fine.'}</div></div>${icon('layers', 'muted')}</div>
      ${dueTopics.length
        ? `<div class="due-list">${dueTopics.slice(0, 6).map((d) => `
            <a class="due-row" href="#/revise/flashcards/${d.topic.id}" style="text-decoration:none;color:inherit">
              <span class="due-row__day">${icon('refresh')}</span>
              <span style="flex:1;min-width:0"><strong style="font-size:.84rem;display:block">${esc(d.topic.title)}</strong><span class="tiny muted">${d.due} card${d.due > 1 ? 's' : ''} due</span></span>
              ${icon('chevronRight', 'muted')}
            </a>`).join('')}</div>`
        : `<p class="small muted" style="margin:0">Finish a lesson and review its flashcards. REVIX will bring them back at the right time.</p>`}
    </section>

    <section class="card">
      <div class="card__head"><div><div class="card__title">Your topic evidence</div><div class="card__sub">Where revision will make the most difference</div></div></div>
      ${studied.length ? `<div class="due-list">
        ${studied.sort((a, b) => masteryOf(a).score - masteryOf(b).score).slice(0, 6).map((t) => {
          const m = masteryOf(t);
          return `<a class="due-row" href="#/topic/${t.id}" style="text-decoration:none;color:inherit">
            <span class="due-row__day" style="background:var(--brand-100);color:var(--brand-700);font-size:.68rem">${m.score}</span>
            <span style="flex:1;min-width:0"><strong style="font-size:.84rem;display:block">${esc(t.title)}</strong><span class="tiny muted">${esc(t.subjectName)} · ${esc(m.nextStep.label)}</span></span>
            ${masteryPill(m.status)}
          </a>`;
        }).join('')}
      </div>` : `<p class="small muted" style="margin:0">No topics started yet. <a href="#/subjects">Choose a subject</a> to begin.</p>`}
    </section>
  </div>`;
}

function masteryOf(topic) {
  return computeMastery(topic, topicState(topic.id), new Date());
}

/* ---------------- flashcards ---------------- */

function buildDeck(topicId) {
  const state = store.state;
  const topics = allTopics(state).filter((t) => !t.outline && masteryOf(t).status !== 'not-started' && (!topicId || t.id === topicId));
  const entries = [];
  for (const topic of topics) {
    for (const card of topic.flashcards) {
      entries.push({ card, topic, srs: state.cards?.[card.id] ?? createCard(card.id) });
    }
  }
  const due = entries.filter((e) => e.srs.reps > 0 && isDue(e.srs)).sort((a, b) => new Date(a.srs.due) - new Date(b.srs.due));
  const fresh = entries.filter((e) => !e.srs.reps);
  const future = entries.filter((e) => e.srs.reps > 0 && !isDue(e.srs)).sort((a, b) => new Date(a.srs.due) - new Date(b.srs.due));
  return [...due, ...fresh, ...future].slice(0, 20);
}

export function renderFlashcards(params) {
  const state = store.state;
  const topicId = params.topicId ?? null;
  const key = topicId ?? 'all';
  if (flash.key !== key) {
    flash.key = key;
    flash.ids = buildDeck(topicId).map((e) => e.card.id);
    flash.index = 0;
    flash.flipped = false;
    flash.reviewed = 0;
  }
  const allTopicsList = allTopics(state);
  const deck = flash.ids.map((id) => {
    for (const t of allTopicsList) {
      const card = t.flashcards.find((c) => c.id === id);
      if (card) return { card, topic: t, srs: state.cards?.[id] ?? createCard(id) };
    }
    return null;
  }).filter(Boolean);
  const current = deck[flash.index];

  if (!deck.length) {
    return `<div class="quiz-shell">
      <a class="link-arrow" href="#/revise">${icon('arrowLeft')} Revision hub</a>
      <div class="card" style="margin-top:14px">${emptyState({
        iconName: 'layers',
        title: 'No flashcards yet',
        text: 'Finish a lesson to unlock its flashcards. They will appear here automatically.',
        action: '<a class="btn btn--primary" href="#/subjects">Find a topic</a>',
      })}</div>
    </div>`;
  }

  if (!current) {
    return `<div class="quiz-shell">
      <div class="quiz-card" style="text-align:center;padding:36px">
        <div class="lesson-complete__badge" style="margin:0 auto 16px">${icon('check')}</div>
        <h2>Deck complete</h2>
        <p class="muted">You reviewed ${flash.reviewed} card${flash.reviewed === 1 ? '' : 's'}. ${dueSummary()}</p>
        <div class="row" style="justify-content:center;gap:8px;margin-top:16px;flex-wrap:wrap">
          <a class="btn btn--primary" href="#/revise">Back to revision hub</a>
          <button class="btn btn--ghost" data-flash-reset>Review again</button>
          ${topicId ? `<a class="btn btn--ghost" href="#/topic/${topicId}">Back to topic</a>` : ''}
        </div>
      </div>
    </div>`;
  }

  const card = current.card;
  const preview = Object.fromEntries(['again', 'hard', 'good', 'easy'].map((rating) => {
    const next = rateCard(current.srs, rating);
    return [rating, intervalLabel(next.interval)];
  }));
  const dueNow = deck.filter((d) => d.srs.reps > 0 && isDue(d.srs)).length;

  return `<div class="flash-stage">
    <div class="row row--between row--wrap" style="margin-bottom:12px">
      <a class="link-arrow" href="#/revise">${icon('arrowLeft')} Revision hub</a>
      <span class="flash-counter">Card ${flash.index + 1} of ${deck.length} · ${dueNow} due</span>
    </div>
    ${progressBar((flash.index / deck.length) * 100)}
    <div class="flash-meta">
      <span>${esc(current.topic.title)}${card.tag ? ` · ${esc(card.tag)}` : ''}</span>
      <span class="pill pill--slate">${esc(current.topic.subjectName)}</span>
    </div>

    <div class="flashcard ${flash.flipped ? 'is-flipped' : ''}" data-flashcard tabindex="0" role="button" aria-label="Flashcard: tap to flip">
      <div class="flashcard__inner">
        <div class="flash-face flash-face--front">
          <span class="flash-face__label">${esc(card.tag ?? 'Question')}</span>
          <div class="flash-face__text">${esc(card.front)}</div>
          <span class="flash-face__hint">Tap or press space to reveal</span>
        </div>
        <div class="flash-face flash-face--back">
          <span class="flash-face__label">Answer</span>
          <div class="flash-face__text">${esc(card.back)}</div>
          <span class="flash-face__hint">${esc(current.topic.title)}</span>
        </div>
      </div>
    </div>

    ${flash.flipped ? `<div class="rating-row">
      ${[['again', 'Again', preview.again], ['hard', 'Hard', preview.hard], ['good', 'Good', preview.good], ['easy', 'Easy', preview.easy]].map(([key, label, interval]) => `
        <button class="rating-btn" data-rating="${key}">${label} <span>${interval}</span></button>`).join('')}
    </div>
    <p class="tiny muted center" style="margin-top:10px">Be honest. “Again” is not a failure: it schedules the card sooner. Keyboard: 1–4.</p>`
    : `<button class="btn btn--primary btn--lg btn--block" style="margin-top:14px" data-flip>Reveal answer</button>`}
  </div>`;
}

function dueSummary() {
  const state = store.state;
  const due = allTopics(state).flatMap((t) => t.flashcards.map((c) => state.cards?.[c.id]).filter(Boolean)).filter((c) => isDue(c)).length;
  return due ? `${due} card${due === 1 ? '' : 's'} still due.` : 'Nothing else is due right now.';
}

export function bindFlashcards(root, params) {
  const flip = () => {
    flash.flipped = !flash.flipped;
    rerender();
  };
  root.querySelector('[data-flip]')?.addEventListener('click', flip);
  root.querySelector('[data-flashcard]')?.addEventListener('click', flip);
  root.querySelector('[data-flash-reset]')?.addEventListener('click', () => {
    flash.key = null;
    flash.index = 0;
    flash.reviewed = 0;
    rerender();
  });

  root.querySelectorAll('[data-rating]').forEach((btn) => {
    btn.addEventListener('click', (event) => {
      event.stopPropagation();
      rateFlash(btn.dataset.rating, params);
    });
  });

  const onKey = (event) => {
    if (event.target.matches('input, textarea, select')) return;
    if (event.code === 'Space') {
      event.preventDefault();
      if (!flash.flipped) flip();
      return;
    }
    if (!flash.flipped) return;
    const map = { 1: 'again', 2: 'hard', 3: 'good', 4: 'easy' };
    if (map[event.key]) rateFlash(map[event.key], params);
  };
  document.addEventListener('keydown', onKey);
  document.addEventListener('revix:route', () => document.removeEventListener('keydown', onKey), { once: true });
}

function rateFlash(rating, params) {
  const state = store.state;
  const cardId = flash.ids[flash.index];
  if (!cardId) return;
  let topic = null;
  for (const t of allTopics(state)) {
    if (t.flashcards.some((c) => c.id === cardId)) { topic = t; break; }
  }
  mutate((draft) => {
    draft.cards ??= {};
    draft.cards[cardId] = rateCard(draft.cards[cardId] ?? createCard(cardId), rating);
    logActivity({ topic: topic?.id ?? null, cards: 1, xp: 3, minutes: 0.4 });
  });
  flash.reviewed += 1;
  flash.index += 1;
  flash.flipped = false;
  rerender();
}

/* ---------------- quick-fire ---------------- */

function buildQuickfirePool(topicId = null) {
  const state = store.state;
  const topics = allTopics(state);
  const studied = topics.filter((t) => masteryOf(t).status !== 'not-started' && (!topicId || t.id === topicId));
  const poolFrom = (list) => list.flatMap((t) => t.skillsCheck
    .filter((q) => ['mcq', 'gap', 'numeric', 'algebra'].includes(q.type))
    .map((q) => ({ question: q, topic: t })));
  return poolFrom(studied).sort(() => Math.random() - 0.5).slice(0, 12);
}

export function renderQuickfire(params = {}) {
  const topicId = params.topicId ?? null;
  if (qf.topicId !== topicId) qf.active = false;
  if (!qf.active) {
    qf.topicId = topicId;
    qf.questions = buildQuickfirePool(topicId);
    qf.index = 0;
    qf.score = 0;
    qf.answered = 0;
    qf.timeLeft = 60;
    qf.saved = false;
    qf.stats = {};
    qf.active = true;
    qf.timer = setInterval(() => {
      if (!location.hash.startsWith('#/revise/quickfire')) {
        clearInterval(qf.timer);
        qf.active = false;
        return;
      }
      qf.timeLeft = Math.max(0, qf.timeLeft - 1);
      const el = document.querySelector('[data-qf-time]');
      if (el) {
        el.textContent = `${qf.timeLeft}s`;
        el.parentElement?.classList.toggle('is-low', qf.timeLeft <= 10);
      }
      if (qf.timeLeft <= 0) finishQuickfire();
    }, 1000);
  }

  if (!qf.questions.length) {
    return `<div class="quiz-shell">${emptyState({ iconName: 'bolt', title: 'Nothing to recall yet', text: 'Study one topic first. Quick-fire draws from questions you have met.', action: '<a class="btn btn--primary" href="#/subjects">Choose a topic</a>' })}</div>`;
  }

  if (qf.timeLeft <= 0 || qf.index >= qf.questions.length) {
    return quickfireSummary();
  }

  const item = qf.questions[qf.index];
  const q = item.question;

  return `<div class="qf-shell">
    <div class="row row--between row--wrap" style="margin-bottom:12px">
      <a class="link-arrow" href="#/revise">${icon('arrowLeft')} Revision hub</a>
      <div class="qf-score"><span>${qf.score} correct</span><span>${qf.answered} answered</span></div>
    </div>
    <div class="qf-head">
      <div><span class="eyebrow" style="margin:0">Quick-fire recall</span><div class="tiny muted">${esc(item.topic.title)}</div></div>
      <div class="qf-timer" data-qf-timer>${icon('timer')} <span data-qf-time>${qf.timeLeft}s</span></div>
    </div>
    <div class="qf-bar"><span style="width:${(qf.timeLeft / 60) * 100}%"></span></div>

    <div class="quiz-card" data-qf-question="${q.id}">
      <div class="quiz-meta"><span class="pill pill--brand">${esc(labelForType(q.type))}</span><span class="pill">${maxMarks(q)} mark${maxMarks(q) === 1 ? '' : 's'}</span></div>
      <h2 class="quiz-q">${esc(q.prompt)}</h2>
      <div class="quiz-body">${renderAnswer(q, { compact: true })}</div>
      <div class="qf-feedback" data-qf-feedback></div>
      ${['numeric', 'gap', 'algebra'].includes(q.type) ? `<button class="btn btn--primary btn--block" style="margin-top:10px" data-qf-submit>Answer</button>` : ''}
    </div>
    <p class="tiny muted center" style="margin-top:12px">Answer fast, but read the question. A wrong answer is useful: it goes into Mistake Review.</p>
  </div>`;
}

export function bindQuickfire(root) {
  if (!qf.active || qf.timeLeft <= 0) return;
  const item = qf.questions[qf.index];
  if (!item) return;
  const q = item.question;
  const scope = root.querySelector(`[data-qf-question="${q.id}"]`);
  const feedback = root.querySelector('[data-qf-feedback]');
  if (!scope || !feedback) return;
  bindAnswerInput(scope, q);
  let locked = false;

  const answer = (response) => {
    if (locked) return;
    locked = true;
    const result = markQuestion(q, response);
    const correct = result.correct;
    if (correct) qf.score += 1;
    qf.answered += 1;
    const stat = qf.stats[item.topic.id] ?? { correct: 0, total: 0 };
    stat.total += 1;
    if (correct) stat.correct += 1;
    qf.stats[item.topic.id] = stat;
    feedback.innerHTML = `<div class="feedback feedback--${correct ? 'good' : 'bad'}" style="padding:10px 12px"><strong>${correct ? 'Correct' : 'Not quite'}</strong> ${esc(correct ? q.explain ?? '' : `The answer is ${q.type === 'mcq' ? q.options[q.answer] : q.answer}.`)}</div>`;
    if (!correct) {
      recordMistake({
        topicId: item.topic.id, questionId: q.id, section: q.section,
        prompt: q.prompt, answer: response, result, source: 'quickfire',
      });
    }
    setTimeout(() => {
      qf.index += 1;
      if (qf.index >= qf.questions.length) finishQuickfire(true);
      else rerender();
    }, correct ? 620 : 1400);
  };

  scope.querySelectorAll('.option').forEach((btn) => {
    btn.addEventListener('click', () => answer(Number(btn.dataset.option)));
  });
  root.querySelector('[data-qf-submit]')?.addEventListener('click', () => {
    const response = readAnswer(scope, q);
    if (!String(response).trim()) return;
    answer(response);
  });
}

function finishQuickfire(finishedEarly = false) {
  if (!qf.active || qf.saved) return;
  clearInterval(qf.timer);
  qf.saved = true;
  qf.timeLeft = 0;
  const awarded = qf.score;
  mutate((state) => {
    for (const [topicId, stat] of Object.entries(qf.stats)) {
      if (!stat.total) continue;
      const entry = state.topics[topicId] ??= ensureTopic(topicId);
      entry.recall ??= [];
      entry.recall.push({ pct: Math.round((stat.correct / stat.total) * 100), correct: stat.correct, total: stat.total, at: new Date().toISOString(), kind: 'quickfire' });
      entry.recall = entry.recall.slice(-40);
    }
    logActivity({ questions: qf.answered, marks: awarded, xp: 8 + awarded * 4, minutes: 1 });
  });
  mutate(() => {});
  rerender();
}

function quickfireSummary() {
  const accuracy = qf.answered ? Math.round((qf.score / qf.answered) * 100) : 0;
  return `<div class="qf-shell">
    <div class="quiz-card qf-done">
      ${ring(accuracy, { size: 132, stroke: 10, tone: accuracy >= 70 ? 'teal' : 'amber', label: `${accuracy}%`, sub: 'Accuracy' })}
      <h2 style="margin-top:14px">${accuracy >= 70 ? 'Sharp recall' : 'Good practice'}</h2>
      <p class="muted">${qf.score} correct from ${qf.answered} answered in this session. ${qf.score ? `Each correct answer is evidence you can recall under time pressure.` : 'Slow down and read each question twice next time.'}</p>
      <div class="result-stats" style="justify-content:center">
        <div class="result-stat"><b>${qf.answered}</b><span>Answered</span></div>
        <div class="result-stat"><b>${qf.score}</b><span>Correct</span></div>
        <div class="result-stat"><b>+${8 + qf.score * 4}</b><span>XP earned</span></div>
      </div>
      <div class="row" style="justify-content:center;gap:8px;margin-top:18px;flex-wrap:wrap">
        <a class="btn btn--primary" href="#/revise">Back to revision</a>
        <button class="btn btn--ghost" data-qf-restart>Play again</button>
        <a class="btn btn--ghost" href="#/revise/mistakes">Review mistakes</a>
      </div>
    </div>
  </div>`;
}

export function bindQuickfireSummary(root) {
  root.querySelector('[data-qf-restart]')?.addEventListener('click', () => {
    clearInterval(qf.timer);
    qf.active = false;
    qf.saved = false;
    rerender();
  });
}

/* ---------------- mixed revision ---------------- */

function buildMixedSet() {
  const state = store.state;
  const studied = allTopics(state).filter((t) => masteryOf(t).status !== 'not-started' && !t.outline);
  if (!studied.length) return [];
  const weighted = [];
  for (const topic of studied) {
    const m = masteryOf(topic);
    const weight = Math.max(1, 5 - Math.floor(m.score / 25));
    for (let i = 0; i < weight; i += 1) weighted.push(topic);
  }
  const selected = [];
  const used = new Set();
  let guard = 0;
  while (selected.length < 8 && guard < 120) {
    guard += 1;
    const topic = weighted[Math.floor(Math.random() * weighted.length)];
    const pool = topic.skillsCheck.filter((q) => ['mcq', 'gap', 'numeric', 'short'].includes(q.type));
    if (!pool.length) continue;
    const q = pool[Math.floor(Math.random() * pool.length)];
    if (used.has(q.id)) continue;
    used.add(q.id);
    selected.push({ question: q, topic });
  }
  return selected;
}

export function renderMixed() {
  const studied = allTopics(store.state).filter((t) => masteryOf(t).status !== 'not-started');
  if (!studied.length) {
    return `<div class="quiz-shell">${emptyState({ iconName: 'refresh', title: 'Mixed revision needs some evidence', text: 'Study at least one topic, then REVIX will mix questions from across your subjects.', action: '<a class="btn btn--primary" href="#/subjects">Start a topic</a>' })}</div>`;
  }
  if (!mix.questions.length) mix.questions = buildMixedSet();
  if (!mix.questions.length) {
    return `<div class="quiz-shell">${emptyState({ iconName: 'refresh', title: 'No questions available', text: 'The topics you have studied do not have quick questions yet.', action: '<a class="btn btn--primary" href="#/revise">Back to revision</a>' })}</div>`;
  }

  const awarded = mix.results ? mix.results.reduce((s, r) => s + r.result.awarded, 0) : 0;
  const max = mix.results ? mix.results.reduce((s, r) => s + r.result.max, 0) : 0;
  const pct = max ? Math.round((awarded / max) * 100) : 0;

  return `<div class="quiz-shell">
    <div class="row row--between row--wrap" style="margin-bottom:14px">
      <a class="link-arrow" href="#/revise">${icon('arrowLeft')} Revision hub</a>
      <span class="chip">${icon('refresh')} Mixed revision · ${mix.questions.length} questions</span>
    </div>

    ${mix.results ? `<div class="result-hero" style="margin-bottom:16px">
      ${ring(pct, { size: 120, stroke: 9, tone: pct >= 70 ? 'teal' : 'amber', label: `${pct}%`, sub: 'Mixed set' })}
      <div><h2>${pct >= 70 ? 'Holding up across topics' : 'Good diagnostic session'}</h2><p>${awarded} of ${max} marks across ${new Set(mix.questions.map((q) => q.topic.id)).size} ${new Set(mix.questions.map((q) => q.topic.id)).size === 1 ? 'topic' : 'topics'}. The breakdown below shows where recall is weaker.</p></div>
    </div>` : `<div class="card" style="margin-bottom:16px"><div class="card__title">A set built from your weakest topics</div><p class="small muted" style="margin:4px 0 0">Answer in your own words. Each question is marked against its mark scheme.</p></div>`}

    <div class="stack" style="gap:14px">
      ${mix.questions.map(({ question, topic }, i) => {
        const result = mix.results?.[i]?.result;
        return `<section class="card" data-mix-item="${question.id}">
          <div class="row row--between row--wrap" style="margin-bottom:6px">
            <div class="row" style="gap:8px">
              <span class="pill pill--brand">Q${i + 1}</span>
              <span class="pill pill--slate">${esc(topic.subjectName)}</span>
              <span class="tiny muted">${esc(topic.title)}</span>
            </div>
            ${result ? `<span class="pill ${result.awarded === result.max ? 'pill--teal' : result.awarded ? 'pill--amber' : 'pill--coral'}">${result.awarded}/${result.max}</span>` : `<span class="pill">${maxMarks(question)} ${maxMarks(question) === 1 ? 'mark' : 'marks'}</span>`}
          </div>
          <div class="quiz-q" style="font-size:1rem">${esc(question.prompt)}</div>
          ${result
            ? `<div class="model-answer" style="margin-bottom:10px"><div class="model-answer__label">Your answer</div>${esc(Array.isArray(mix.results[i].answer) ? mix.results[i].answer.join(', ') : (mix.results[i].answer || 'No answer given'))}</div>${renderResult(result, question, { showModel: true })}`
            : `<div class="quiz-body" data-answer-scope>${renderAnswer(question, { compact: true })}</div>`}
        </section>`;
      }).join('')}
    </div>

    <div class="row row--between row--wrap" style="margin-top:18px">
      <a class="btn btn--ghost" href="#/revise">Leave session</a>
      ${mix.results
        ? `<div class="row" style="gap:8px"><a class="btn btn--ghost" href="#/revise/mistakes">Review mistakes</a><button class="btn btn--primary" data-mix-new>New mixed set</button></div>`
        : `<button class="btn btn--primary btn--lg" data-mix-submit>Submit and mark ${icon('arrowRight')}</button>`}
    </div>
  </div>`;
}

export function bindMixed(root) {
  mix.questions.forEach(({ question }) => {
    const scope = root.querySelector(`[data-mix-item="${question.id}"] [data-answer-scope]`);
    if (scope) bindAnswerInput(scope, question);
  });

  root.querySelector('[data-mix-submit]')?.addEventListener('click', () => {
    const results = mix.questions.map(({ question }) => {
      const scope = root.querySelector(`[data-mix-item="${question.id}"] [data-answer-scope]`);
      const answer = scope ? readAnswer(scope, question) : '';
      return { question, answer, result: markQuestion(question, answer) };
    });
    const answered = results.filter((r) => (Array.isArray(r.answer) ? r.answer.length : String(r.answer).trim())).length;
    if (!answered) {
      alert('Answer at least one question first.');
      return;
    }
    mix.results = results;

    const byTopic = new Map();
    for (const r of results) {
      const topicId = mix.questions.find((m) => m.question.id === r.question.id)?.topic.id;
      if (!topicId) continue;
      const stat = byTopic.get(topicId) ?? { correct: 0, total: 0, awarded: 0, max: 0 };
      stat.total += 1;
      stat.awarded += r.result.awarded;
      stat.max += r.result.max;
      if (r.result.correct) stat.correct += 1;
      byTopic.set(topicId, stat);
      if (r.result.awarded < r.result.max) {
        recordMistake({
          topicId, questionId: r.question.id, section: r.question.section,
          prompt: r.question.prompt, answer: r.answer, result: r.result, source: 'mixed',
        });
      }
    }

    const awarded = results.reduce((s, r) => s + r.result.awarded, 0);
    mutate((state) => {
      for (const [topicId, stat] of byTopic) {
        const entry = state.topics[topicId] ??= ensureTopic(topicId);
        entry.recall ??= [];
        entry.recall.push({ pct: Math.round((stat.awarded / stat.max) * 100), correct: stat.correct, total: stat.total, at: new Date().toISOString(), kind: 'mixed' });
        entry.recall = entry.recall.slice(-40);
      }
      logActivity({ questions: results.length, marks: awarded, xp: 20 + awarded * 2, minutes: 6 });
    });
    mutate(() => {});
    rerender();
  });

  root.querySelector('[data-mix-new]')?.addEventListener('click', () => {
    mix.questions = buildMixedSet();
    mix.results = null;
    rerender();
  });
}

/* ---------------- mistakes ---------------- */

export function renderMistakes() {
  const state = store.state;
  const mistakes = state.mistakes ?? [];
  const open = mistakes.filter((m) => !m.resolved);
  const fixed = mistakes.filter((m) => m.resolved);

  return `${pageHead('Revision', 'Mistake review', 'The exact answers that lost marks. Fixing them is one of the fastest ways to improve.', `<a class="btn btn--ghost" href="#/revise">${icon('arrowLeft')} Revision hub</a>`)}
  ${!mistakes.length ? `<div class="card">${emptyState({
    iconName: 'fix',
    title: 'No mistakes collected yet',
    text: 'Answer a Skills Check or some quick-fire questions. Anything you miss will appear here with the mark scheme.',
    action: '<a class="btn btn--primary" href="#/revise/quickfire">Start quick-fire</a>',
  })}</div>` : ''}

  ${open.length ? `<div class="stack" style="gap:14px">
    ${open.map((m) => {
      const topic = topicById(m.topicId, state);
      const question = topic ? [...topic.skillsCheck, ...topic.exam].find((q) => q.id === m.questionId) : null;
      return `<section class="card" data-mistake="${m.id}">
        <div class="row row--between row--wrap" style="gap:8px;margin-bottom:8px">
          <div class="row" style="gap:8px;flex-wrap:wrap">
            <span class="pill pill--coral">${icon('fix')} ${esc(m.source ?? 'check')}</span>
            ${topic ? `<a class="pill" href="#/topic/${topic.id}">${esc(topic.title)}</a>` : ''}
            <span class="tiny muted">${m.attempts > 1 ? `${m.attempts} attempts` : 'First attempt'}</span>
          </div>
          <span class="pill pill--slate">${m.awarded}/${m.max}</span>
        </div>
        <div class="quiz-q" style="font-size:1rem;margin-bottom:8px">${esc(m.prompt)}</div>
        <details style="margin-bottom:10px">
          <summary class="tiny muted" style="cursor:pointer">Show my previous answer</summary>
          <div class="model-answer" style="margin-top:6px">${esc(m.answer || 'No answer')}</div>
        </details>
        ${question ? `
          <div data-mistake-scope>${renderAnswer(question, { compact: true })}</div>
          <div class="row" style="gap:8px;margin-top:10px">
            <button class="btn btn--sm btn--primary" data-mistake-check>Try again</button>
            <button class="btn btn--sm btn--ghost" data-mistake-skip>I will ask my teacher</button>
          </div>
          <div data-mistake-feedback></div>`
        : `<p class="small muted">This question is no longer in the topic content, so it cannot be retried here.</p>`}
      </section>`;
    }).join('')}
  </div>` : mistakes.length ? `<div class="card">${emptyState({ iconName: 'check', title: 'Every mistake is fixed', text: 'Answer new questions to keep finding gaps. That is how mastery is built.', action: '<a class="btn btn--primary" href="#/revise/quickfire">Quick-fire practice</a>' })}</div>` : ''}

  ${fixed.length ? `<section class="card" style="margin-top:16px">
    <div class="card__head"><div><div class="card__title">Fixed</div><div class="card__sub">${fixed.length} resolved question${fixed.length === 1 ? '' : 's'}</div></div>${icon('check', 'muted')}</div>
    ${fixed.slice(0, 5).map((m) => `<div class="row" style="gap:8px;padding:6px 0;color:var(--ink-3)"><span style="color:var(--teal)">${icon('check')}</span><span class="small" style="text-decoration:line-through">${esc(m.prompt)}</span></div>`).join('')}
  </section>` : ''}`;
}

export function bindMistakes(root) {
  const state = store.state;
  root.querySelectorAll('[data-mistake]').forEach((card) => {
    const mistake = state.mistakes.find((m) => m.id === card.dataset.mistake);
    if (!mistake) return;
    const topic = topicById(mistake.topicId, state);
    const question = topic ? [...topic.skillsCheck, ...topic.exam].find((q) => q.id === mistake.questionId) : null;
    const scope = card.querySelector('[data-mistake-scope]');
    const feedback = card.querySelector('[data-mistake-feedback]');
    if (!question || !scope) return;
    bindAnswerInput(scope, question);
    card.querySelector('[data-mistake-check]')?.addEventListener('click', () => {
      const answer = readAnswer(scope, question);
      const result = markQuestion(question, answer);
      feedback.innerHTML = renderResult(result, question);
      if (result.correct) {
        mutate(() => resolveMistake(mistake.id));
        grantXp(10, { topic: topic.id, label: 'Mistake fixed' });
        setTimeout(() => rerender(), 900);
      }
    });
    card.querySelector('[data-mistake-skip]')?.addEventListener('click', () => {
      feedback.innerHTML = `<div class="feedback feedback--info">${icon('info')}<p style="margin-top:4px">Kept in your list. Ask your teacher about the part that is unclear, then come back and try again.</p></div>`;
    });
  });
}

/* ---------------- last minute ---------------- */

export function renderLastMinute(params) {
  const state = store.state;
  const topics = allTopics(state).filter((t) => !t.outline);
  const studied = topics.filter((t) => masteryOf(t).status !== 'not-started');
  const list = studied.length ? studied : topics;
  if (!params.topicId) {
    return `${pageHead('Revision', 'Last-minute revision', 'One page. The key facts, the common mistakes, and five quick checks.', `<a class="btn btn--ghost" href="#/revise">${icon('arrowLeft')} Revision hub</a>`)}
    <div class="subj-grid">
      ${list.map((t) => {
        const m = masteryOf(t);
        return `<a class="topic-row card" href="#/revise/lastminute/${t.id}" style="text-decoration:none;color:inherit">
          <span class="topic-row__index">${esc(t.subjectCode ?? '')}</span>
          <span><span class="topic-row__title">${esc(t.title)}</span><span class="topic-row__sub">${t.summary?.length ?? 0} summary points · ${t.keyTerms.length} terms</span></span>
          <span class="topic-row__right">${masteryPill(m.status)}${icon('chevronRight')}</span>
        </a>`;
      }).join('')}
    </div>`;
  }
  const topic = topicById(params.topicId, state);
  if (!topic) return emptyState({ title: 'Topic not found', text: 'That topic is not in your curriculum.' });

  return `<div class="quiz-shell">
    <div class="row row--between row--wrap" style="margin-bottom:14px">
      <a class="link-arrow" href="#/revise/lastminute">${icon('arrowLeft')} All topics</a>
      <span class="chip">${icon('timer')} Last-minute revision</span>
    </div>
    <article class="card card--pad-lg">
      <span class="eyebrow">${esc(topic.subjectName)}</span>
      <h1 style="margin-bottom:6px">${esc(topic.title)}</h1>
      <p class="muted small">${esc(topic.subtitle ?? '')}</p>
      <hr class="divider">
      <div class="grid grid--2">
        <div>
          <h3 style="font-size:.95rem;margin-bottom:8px">Key things to remember</h3>
          <ul class="fact-list">${(topic.keyFacts ?? []).slice(0, 5).map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
        </div>
        <div>
          <h3 style="font-size:.95rem;margin-bottom:8px">Words that earn marks</h3>
          <dl class="term-list">${(topic.keyTerms ?? []).slice(0, 4).map((t) => `<div><dt>${esc(t.term)}</dt><dd>${esc(t.meaning)}</dd></div>`).join('')}</dl>
        </div>
      </div>
      <hr class="divider">
      <h3 style="font-size:.95rem;margin-bottom:8px">Do not say this</h3>
      <ul class="fact-list">${(topic.misconceptions ?? []).map((m) => `<li>${esc(m)}</li>`).join('')}</ul>
      <hr class="divider">
      <h3 style="font-size:.95rem;margin-bottom:8px">The summary</h3>
      <ul class="fact-list">${(topic.summary ?? []).map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
    </article>

    <section class="card" style="margin-top:16px">
      <div class="card__head"><div><div class="card__title">Five quick checks</div><div class="card__sub">Say the answer out loud, then reveal it and be honest.</div></div><span class="pill pill--brand">${topic.skillsCheck.length >= 5 ? '5 questions' : `${topic.skillsCheck.length} questions`}</span></div>
      <div class="stack" style="gap:12px" data-lastminute>
        ${topic.skillsCheck.slice(0, 5).map((q, i) => `<div class="inline-check" data-lm="${i}">
          <div class="inline-check__prompt">${i + 1}. ${esc(q.prompt)}</div>
          <div class="row" style="gap:8px;margin-top:8px">
            <button class="btn btn--sm btn--ghost" data-lm-reveal="${i}">Reveal answer</button>
            <button class="btn btn--sm btn--soft" data-lm-got="${i}">I said it</button>
            <button class="btn btn--sm btn--ghost" data-lm-missed="${i}">Not yet</button>
          </div>
          <div data-lm-answer="${i}" hidden class="feedback feedback--info" style="margin-top:8px">${esc(q.model ?? q.explain ?? (q.type === 'mcq' ? q.options[q.answer] : q.answer ?? ''))}</div>
        </div>`).join('')}
      </div>
      <div class="row row--between row--wrap" style="margin-top:14px">
        <span class="tiny muted" data-lm-score>Be honest with yourself. This is a check, not a test.</span>
        <button class="btn btn--primary" data-lm-finish>Finish revision session</button>
      </div>
    </section>

    <div class="row" style="gap:8px;margin-top:16px;flex-wrap:wrap">
      <a class="btn btn--ghost" href="#/revise/flashcards/${topic.id}">${icon('layers')} Flashcards</a>
      <a class="btn btn--ghost" href="#/check/${topic.id}">${icon('target')} Full Skills Check</a>
      <a class="btn btn--ghost" href="#/topic/${topic.id}">${icon('book')} Return to topic</a>
    </div>
  </div>`;
}

export function bindLastMinute(root, params) {
  if (!params.topicId) return;
  const got = new Set();
  const updateScore = () => {
    const display = root.querySelector('[data-lm-score]');
    if (display) display.textContent = `${got.size} of ${Math.min(5, topicById(params.topicId, store.state)?.skillsCheck.length ?? 0)} recalled. ${got.size >= 4 ? 'You are ready.' : 'Look again at the ones you missed.'}`;
  };
  root.querySelectorAll('[data-lm-reveal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const i = btn.dataset.lmReveal;
      const box = root.querySelector(`[data-lm-answer="${i}"]`);
      if (box) box.hidden = false;
    });
  });
  root.querySelectorAll('[data-lm-got]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const i = btn.dataset.lmGot;
      got.add(i);
      const box = root.querySelector(`[data-lm-answer="${i}"]`);
      if (box) box.hidden = false;
      btn.textContent = 'Recalled';
      btn.disabled = true;
      updateScore();
    });
  });
  root.querySelectorAll('[data-lm-missed]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const box = root.querySelector(`[data-lm-answer="${btn.dataset.lmMissed}"]`);
      if (box) box.hidden = false;
      updateScore();
    });
  });
  root.querySelector('[data-lm-finish]')?.addEventListener('click', () => {
    const topic = topicById(params.topicId, store.state);
    if (!topic) return;
    mutate((state) => {
      logActivity({ topic: topic.id, lastMinute: 1, questions: Math.min(5, topic.skillsCheck.length), xp: 15, minutes: 5 });
      const entry = state.topics[topic.id] ??= ensureTopic(topic.id);
      entry.recall ??= [];
      entry.recall.push({ pct: Math.round((got.size / Math.max(1, Math.min(5, topic.skillsCheck.length))) * 100), correct: got.size, total: Math.min(5, topic.skillsCheck.length), at: new Date().toISOString(), kind: 'lastminute', selfReport: true });
    });
    location.hash = '#/revise';
  });
}
