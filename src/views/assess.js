import {
  esc, icon, ring, progressBar, masteryPill, subjectIcon, emptyState, statusMeta, rerender,
} from '../ui.js';
import {
  store, topicState, ensureTopic, mutate, grantXp, logActivity, recordMistake,
} from '../store.js';
import { topicById, subjectById } from '../curriculum.js';
import { markQuestion, markSet, maxMarks } from '../engines/marking.js';
import { computeMastery } from '../engines/mastery.js';
import { renderAnswer, readAnswer, bindAnswerInput, renderResult, labelForType } from './question.js';

function sectionIndex(topic, sectionId) {
  const i = topic.sections.findIndex((s) => s.id === sectionId);
  return Math.max(0, i);
}

function weakSections(topic, results) {
  const map = new Map();
  for (const { question, result } of results) {
    if (!question.section || result.awarded >= result.max) continue;
    const entry = map.get(question.section) ?? { missed: 0, marks: 0, max: 0 };
    entry.missed += 1;
    entry.marks += result.awarded;
    entry.max += result.max;
    map.set(question.section, entry);
  }
  return [...map.entries()]
    .map(([id, data]) => ({ section: topic.sections.find((s) => s.id === id), ...data }))
    .filter((x) => x.section);
}

function returnCard(topic, pct, results, mode = 'skills') {
  const weak = weakSections(topic, results);
  return `<div class="return-card">
    <h3>${pct >= 80 ? 'Strong work. One more step.' : 'You are making progress.'}</h3>
    <p>${pct >= 80
      ? mode === 'exam'
        ? 'Your exam answers are strong. The next evidence is a later recall, at least three days after your Skills Check.'
        : 'Your understanding is strong. The next evidence is applying it to GCSE-style questions.'
      : 'There are still a few things to master in this topic. Returning to the lesson is a normal part of learning, not a failure.'}</p>
    <div class="return-options">
      <button class="return-option" data-action="revisit">${icon('book')} Revisit the whole lesson <span>${topic.sections.length} sections</span></button>
      ${weak.length ? `<button class="return-option" data-action="weak">${icon('target')} Practise the parts I struggled with <span>${weak.length} section${weak.length > 1 ? 's' : ''}</span></button>` : ''}
      <a class="return-option" href="#/revise/mistakes">${icon('fix')} Review my incorrect answers <span>${results.filter((r) => r.result.awarded < r.result.max).length} questions</span></a>
      <a class="return-option" href="#/check/${topic.id}">${icon('refresh')} Try another Skills Check <span>Fresh attempt</span></a>
    </div>
  </div>`;
}

function analyseResults(results) {
  const hits = [];
  const gaps = [];
  for (const { question, result } of results) {
    for (const point of result.points ?? []) {
      if (point.hit) hits.push(point.text);
      else if (point.text) gaps.push({ text: point.text, section: question.section });
    }
  }
  return { hits: [...new Set(hits)], gaps };
}

/* ---------------- skills check ---------------- */

export function renderSkills(params) {
  const topic = topicById(params.topicId, store.state);
  if (!topic) return emptyState({ title: 'Topic not found', text: 'This topic is not in your curriculum.' });
  if (!topic.skillsCheck?.length) {
    return emptyState({
      title: 'No Skills Check yet',
      text: 'This topic does not have a Skills Check in its current content.',
      action: `<a class="btn btn--primary" href="#/topic/${topic.id}">Back to topic</a>`,
    });
  }
  if (params.qIndex === 'results') return renderSkillsResults(topic);

  const ts = ensureTopic(topic.id);
  const draft = ts.skillDraft ?? { answers: {}, startedAt: new Date().toISOString() };
  const index = Math.max(0, Math.min(topic.skillsCheck.length - 1, Number(params.qIndex ?? 0)));
  const question = topic.skillsCheck[index];
  const answered = Object.keys(draft.answers ?? {}).length;
  const subject = subjectById(topic.subject);
  const best = Math.max(0, ...(ts.skills ?? []).map((s) => s.pct));

  return `<div class="quiz-shell">
    <div class="row row--between row--wrap" style="margin-bottom:14px">
      <a class="link-arrow" href="#/topic/${topic.id}">${icon('arrowLeft')} Back to topic</a>
      <span class="chip">${icon('shield')} Skills Check · ${esc(subject.name)}</span>
    </div>

    <div class="quiz-card">
      <div class="row row--between row--wrap" style="margin-bottom:16px">
        <div>
          <div class="eyebrow" style="margin-bottom:2px">${esc(topic.title)}</div>
          <div class="card__sub">Question ${index + 1} of ${topic.skillsCheck.length} · ${marksLabel(question)} · evidence for mastery</div>
        </div>
        ${best ? `<span class="pill pill--teal">Best so far ${best}%</span>` : `<span class="pill pill--slate">First attempt</span>`}
      </div>
      <div class="quiz-dots">
        ${topic.skillsCheck.map((q, i) => `<span class="quiz-dot ${i === index ? 'is-current' : ''} ${draft.answers?.[q.id] != null && draft.answers[q.id] !== '' ? 'is-done' : ''}"></span>`).join('')}
      </div>

      <div style="margin-top:20px">
        <div class="quiz-meta">
          <span class="pill pill--brand">${esc(labelForType(question.type))}</span>
          <span class="pill">${icon('target')} ${marksLabel(question)}</span>
          ${question.objectives?.length ? `<span class="pill pill--slate">Objective ${esc(question.objectives.join(', '))}</span>` : ''}
        </div>
        <h2 class="quiz-q">${esc(question.prompt)}</h2>
        ${question.type === 'extended' ? '<p class="quiz-sub">Write in full sentences. This is marked against the key features of a strong answer, not one exact wording.</p>' : ''}
        <div class="quiz-body" data-skill-question="${question.id}">
          ${renderAnswer(question)}
        </div>
        <div class="row row--between" style="margin-top:22px;gap:10px;flex-wrap:wrap">
          <div class="row" style="gap:8px">
            <a class="btn btn--ghost" href="#/check/${topic.id}/${Math.max(0, index - 1)}" ${index === 0 ? 'style="opacity:.4;pointer-events:none"' : ''}>${icon('arrowLeft')} Previous</a>
            <button class="btn btn--ghost" data-skip>Skip</button>
          </div>
          <button class="btn btn--primary" data-next>${index === topic.skillsCheck.length - 1 ? 'Finish and mark' : 'Next question'} ${icon('arrowRight')}</button>
        </div>
        <p class="tiny muted" style="margin-top:10px">${answered} of ${topic.skillsCheck.length} answered. A blank answer is marked 0, so guessing is allowed.</p>
      </div>
    </div>
    <div class="note" style="margin-top:14px">${icon('info')}<div>This is formative evidence, not an exam board paper. You can retake it as many times as you like. Mastery needs 80% or more.</div></div>
  </div>`;
}

function marksLabel(q) {
  const m = maxMarks(q);
  return `${m} ${m === 1 ? 'mark' : 'marks'}`;
}

export function bindSkills(root, params) {
  const topic = topicById(params.topicId, store.state);
  if (!topic || params.qIndex === 'results') return;
  const ts = ensureTopic(topic.id);
  const index = Math.max(0, Math.min(topic.skillsCheck.length - 1, Number(params.qIndex ?? 0)));
  const question = topic.skillsCheck[index];
  const scope = root.querySelector(`[data-skill-question="${question.id}"]`);
  if (!scope) return;
  bindAnswerInput(scope, question);

  const saveDraft = (advance) => {
    const response = readAnswer(scope, question);
    mutate((state) => {
      const entry = state.topics[topic.id] ??= ensureTopic(topic.id);
      entry.skillDraft ??= { answers: {}, startedAt: new Date().toISOString() };
      if (Array.isArray(response) ? response.length : String(response).trim()) {
        entry.skillDraft.answers[question.id] = response;
      } else {
        entry.skillDraft.answers[question.id] = '';
      }
    });
    if (advance) {
      if (index === topic.skillsCheck.length - 1) finishSkills(topic);
      else location.hash = `#/check/${topic.id}/${index + 1}`;
    }
  };

  root.querySelector('[data-next]')?.addEventListener('click', () => saveDraft(true));
  root.querySelector('[data-skip]')?.addEventListener('click', () => {
    if (index === topic.skillsCheck.length - 1) finishSkills(topic);
    else location.hash = `#/check/${topic.id}/${index + 1}`;
  });
}

function finishSkills(topic) {
  const ts = ensureTopic(topic.id);
  const draft = ts.skillDraft;
  if (!draft) return;
  const results = topic.skillsCheck.map((q) => ({
    question: q,
    answer: draft.answers?.[q.id] ?? '',
    result: markQuestion(q, draft.answers?.[q.id] ?? ''),
  }));
  const awarded = results.reduce((s, r) => s + r.result.awarded, 0);
  const max = results.reduce((s, r) => s + r.result.max, 0);
  const pct = max ? Math.round((awarded / max) * 100) : 0;

  mutate((state) => {
    const entry = state.topics[topic.id];
    entry.skills ??= [];
    entry.skills.push({
      pct, awarded, max, at: new Date().toISOString(),
      answers: draft.answers,
      needsReview: results.filter((r) => r.result.needsReview).map((r) => r.question.id),
    });
    entry.skills = entry.skills.slice(-20);
    entry.skillDraft = null;
    entry.recall ??= [];
    const previousBest = (entry.skills ?? []).reduce((best, attempt) => Math.max(best, attempt.pct), 0);
    const retryingWeakTopic = entry.skills.length > 1 && previousBest < 70;
    logActivity({ topic: topic.id, questions: results.length, marks: awarded, xp: 15 + Math.min(45, awarded * 2), minutes: 6, returns: retryingWeakTopic ? 1 : 0 });
  });

  for (const r of results) {
    if (r.result.awarded < r.result.max) {
      recordMistake({
        topicId: topic.id,
        questionId: r.question.id,
        section: r.question.section,
        prompt: r.question.prompt,
        answer: r.answer,
        result: r.result,
        source: 'skills',
      });
    }
  }
  mutate(() => {});
  location.hash = `#/check/${topic.id}/results`;
}

function renderSkillsResults(topic) {
  const ts = topicState(topic.id);
  const attempt = ts.skills?.[ts.skills.length - 1];
  if (!attempt) {
    return emptyState({
      title: 'No Skills Check attempt yet',
      text: 'Take the check to see what you understand and what needs work.',
      action: `<a class="btn btn--primary" href="#/check/${topic.id}">Start the Skills Check</a>`,
    });
  }
  const results = topic.skillsCheck.map((q) => ({
    question: q,
    answer: attempt.answers?.[q.id] ?? '',
    result: markQuestion(q, attempt.answers?.[q.id] ?? ''),
  }));
  const mastery = computeMastery(topic, ts, new Date());
  const { hits, gaps } = analyseResults(results);
  const subject = subjectById(topic.subject);
  const tone = attempt.pct >= 80 ? 'teal' : attempt.pct >= 60 ? 'amber' : 'brand';
  const reviewCount = results.filter((r) => r.result.needsReview).length;

  return `<div class="quiz-shell">
    <div class="row row--between row--wrap" style="margin-bottom:14px">
      <a class="link-arrow" href="#/topic/${topic.id}">${icon('arrowLeft')} Back to topic</a>
      <span class="chip">${icon('shield')} Skills Check results</span>
    </div>

    <div class="result-hero">
      ${ring(attempt.pct, { size: 130, stroke: 10, tone, label: `${attempt.pct}%`, sub: 'This attempt' })}
      <div>
        <div class="row row--wrap" style="gap:8px;margin-bottom:6px">
          ${masteryPill(mastery.status)}
          <span class="pill pill--slate">${esc(subject.name)}</span>
        </div>
        <h2>${attempt.pct >= 80 ? 'Strong understanding' : attempt.pct >= 60 ? 'Good progress, gaps to close' : 'A useful starting point'}</h2>
        <p>${attempt.pct >= 80
          ? `You scored ${attempt.awarded} of ${attempt.max}. Mastery still needs exam practice and a later recall.`
          : `You scored ${attempt.awarded} of ${attempt.max}. The mark scheme below shows exactly what to add.`}</p>
        <div class="result-stats">
          <div class="result-stat"><b>${attempt.awarded}/${attempt.max}</b><span>Marks</span></div>
          <div class="result-stat"><b>${results.filter((r) => r.result.awarded === r.result.max).length}/${results.length}</b><span>Full-mark questions</span></div>
          <div class="result-stat"><b>${mastery.score}</b><span>Mastery score</span></div>
          <div class="result-stat"><b>${reviewCount}</b><span>Flagged for review</span></div>
        </div>
      </div>
    </div>

    <div class="grid grid--2" style="margin-top:16px">
      <section class="card">
        <div class="card__title" style="margin-bottom:8px">What you understand</div>
        ${hits.length
          ? hits.slice(0, 6).map((h) => `<div class="row" style="gap:8px;padding:4px 0;align-items:flex-start"><span style="color:var(--teal);margin-top:2px">${icon('check')}</span><span class="small">${esc(h)}</span></div>`).join('')
          : '<p class="small muted">No mark scheme points were credited this time. That is the first thing to fix.</p>'}
      </section>
      <section class="card">
        <div class="card__title" style="margin-bottom:8px">What to work on</div>
        ${gaps.length
          ? gaps.slice(0, 6).map((g) => `<div class="row" style="gap:8px;padding:4px 0;align-items:flex-start"><span style="color:var(--coral);margin-top:2px">${icon('arrowRight')}</span><span class="small">${esc(g.text)}</span></div>`).join('')
          : '<p class="small muted">Every mark scheme point was credited. Move on to exam practice.</p>'}
      </section>
    </div>

    <div style="margin-top:16px">${returnCard(topic, attempt.pct, results)}</div>

    <section class="card" style="margin-top:16px">
      <div class="card__head"><div><div class="card__title">Question by question</div><div class="card__sub">Your answer, the marks and a stronger example</div></div></div>
      <div class="stack" style="gap:18px">
        ${results.map(({ question, answer, result }, i) => `
          <div>
            <div class="row row--between row--wrap" style="gap:8px;margin-bottom:6px">
              <strong style="font-size:.9rem">${i + 1}. ${esc(question.prompt)}</strong>
              <span class="pill ${result.awarded === result.max ? 'pill--teal' : result.awarded ? 'pill--amber' : 'pill--coral'}">${result.awarded}/${result.max} marks</span>
            </div>
            <div class="model-answer" style="margin-bottom:8px"><div class="model-answer__label">Your answer</div>${esc(answer || 'No answer given')}</div>
            ${renderResult(result, question, { showPoints: true, showModel: true })}
          </div>`).join('')}
      </div>
    </section>

    <div class="row" style="justify-content:center;gap:8px;margin:20px 0;flex-wrap:wrap">
      <a class="btn btn--ghost" href="#/topic/${topic.id}">Back to topic</a>
      <a class="btn btn--primary" href="#/exam/${topic.id}">Try exam practice ${icon('arrowRight')}</a>
    </div>
  </div>`;
}

export function bindSkillsResults(root, params) {
  const topic = topicById(params.topicId, store.state);
  if (!topic) return;
  root.querySelectorAll('[data-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const ts = topicState(topic.id);
      const attempt = ts.skills?.[ts.skills.length - 1];
      const results = topic.skillsCheck.map((q) => ({
        question: q,
        result: markQuestion(q, attempt?.answers?.[q.id] ?? ''),
      }));
      const weak = weakSections(topic, results);
      if (btn.dataset.action === 'revisit') {
        location.hash = `#/learn/${topic.id}/0`;
      } else if (btn.dataset.action === 'weak' && weak.length) {
        location.hash = `#/learn/${topic.id}/${sectionIndex(topic, weak[0].section.id)}`;
      }
    });
  });
}

/* ---------------- exam practice ---------------- */

export function renderExam(params) {
  const topic = topicById(params.topicId, store.state);
  if (!topic) return emptyState({ title: 'Topic not found', text: 'This topic is not in your curriculum.' });
  if (topic.outline) return emptyState({ title: 'No exam content', text: 'This imported topic is an outline, so it has no exam practice yet.', action: `<a class="btn btn--primary" href="#/topic/${topic.id}">Back to topic</a>` });
  if (!topic.exam?.length) {
    return emptyState({ title: 'No exam questions yet', text: 'This topic does not have exam practice yet.', action: `<a class="btn btn--primary" href="#/topic/${topic.id}">Back to topic</a>` });
  }
  if (params.qIndex === 'results') return renderExamResults(topic);

  const ts = ensureTopic(topic.id);
  const mastery = computeMastery(topic, ts, new Date());
  const total = topic.exam.reduce((s, q) => s + maxMarks(q), 0);
  const subject = subjectById(topic.subject);
  const reviewCount = resultsNeedingReview(ts);

  return `<div class="quiz-shell">
    <div class="row row--between row--wrap" style="margin-bottom:14px">
      <a class="link-arrow" href="#/topic/${topic.id}">${icon('arrowLeft')} Back to topic</a>
      <span class="chip">${icon('exam')} GCSE-style practice · ${esc(subject.name)}</span>
    </div>

    <div class="quiz-card">
      <div class="row row--between row--wrap" style="margin-bottom:6px">
        <div>
          <div class="eyebrow" style="margin-bottom:2px">Exam practice</div>
          <h1 style="font-size:1.6rem">${esc(topic.title)}</h1>
          <p class="muted small" style="margin:6px 0 0">${topic.exam.length} questions · ${total} marks · marked point by point</p>
        </div>
        ${store.state.settings?.timer === false ? '' : `<div class="qf-timer" data-timer>${icon('timer')} <span>00:00</span></div>`}
      </div>
      <div class="note" style="margin:14px 0">${icon('info')}<div>These questions are original GCSE-style practice written for REVIX. They are not official exam board questions. Answer in your own words: REVIX marks meaning, not exact wording.</div></div>

      <div class="stack" style="gap:22px">
        ${topic.exam.map((q, i) => `<section data-exam-question="${q.id}">
          <div class="row row--between row--wrap" style="gap:8px;margin-bottom:6px">
            <div class="row" style="gap:8px">
              <span class="pill pill--brand">Q${i + 1}</span>
              <span class="pill">${esc(q.command ?? 'Answer')}</span>
              <span class="pill pill--slate">${maxMarks(q)} marks</span>
            </div>
            <span class="tiny muted">${q.type === 'extended' ? 'Extended response' : q.type === 'numeric' ? 'Calculation' : q.type === 'algebra' ? 'Algebra' : 'Written'}</span>
          </div>
          <div class="quiz-q" style="font-size:1.02rem;margin-bottom:8px">${esc(q.prompt)}</div>
          ${q.poem ? `<figure class="poem-card" style="margin-bottom:10px">${q.poem.map((line, li) => `<div class="poem-line"><span class="poem-line__num">${li + 1}</span><span>${esc(line)}</span></div>`).join('')}</figure>` : ''}
          <div data-answer-scope>${renderAnswer(q, { compact: false })}</div>
          ${q.guide ? `<div class="callout callout--exam" style="margin-top:10px"><span class="callout__icon">${icon('exam')}</span><div><h4>How to shape this answer</h4><p>${esc(q.guide)}</p></div></div>` : ''}
        </section>`).join('')}
      </div>

      <div class="row row--between row--wrap" style="margin-top:22px">
        <span class="tiny muted">${reviewCount ? `${reviewCount} previous answer${reviewCount > 1 ? 's' : ''} flagged for review` : 'Your answers are kept on this device.'}</span>
        <button class="btn btn--primary btn--lg" data-submit-exam>Submit and mark ${icon('arrowRight')}</button>
      </div>
    </div>

    <div class="note" style="margin-top:14px">${icon('timer')}<div>${mastery.evidence.bestExamPct != null ? `Your best exam score is ${mastery.evidence.bestExamPct}%.` : 'This is your first exam attempt.'} Mastery needs 70% or more, plus a later recall.</div></div>
  </div>`;
}

function resultsNeedingReview(ts) {
  return (ts.exams ?? []).reduce((sum, e) => sum + (e.needsReview ?? 0), 0);
}

export function bindExam(root, params) {
  const topic = topicById(params.topicId, store.state);
  if (!topic || params.qIndex === 'results') return;

  let seconds = 0;
  const timer = root.querySelector('[data-timer]');
  const interval = setInterval(() => {
    seconds += 1;
    if (timer) {
      const m = String(Math.floor(seconds / 60)).padStart(2, '0');
      const s = String(seconds % 60).padStart(2, '0');
      timer.querySelector('span').textContent = `${m}:${s}`;
      if (seconds >= 900) timer.classList.add('is-low');
    }
  }, 1000);
  const cleanup = () => clearInterval(interval);
  document.addEventListener('revix:route', cleanup, { once: true });

  root.querySelectorAll('[data-exam-question]').forEach((section) => {
    const q = topic.exam.find((x) => x.id === section.dataset.examQuestion);
    const scope = section.querySelector('[data-answer-scope]');
    if (q && scope) bindAnswerInput(scope, q);
  });

  root.querySelector('[data-submit-exam]')?.addEventListener('click', () => {
    const answers = {};
    for (const q of topic.exam) {
      const scope = root.querySelector(`[data-exam-question="${q.id}"] [data-answer-scope]`);
      answers[q.id] = scope ? readAnswer(scope, q) : '';
    }
    const answered = Object.values(answers).filter((a) => (Array.isArray(a) ? a.length : String(a).trim())).length;
    if (!answered) {
      alert('Write at least one answer before submitting.');
      return;
    }
    finishExam(topic, answers, seconds);
  });
}

function finishExam(topic, answers, seconds) {
  const results = topic.exam.map((q) => ({
    question: q,
    answer: answers[q.id],
    result: markQuestion(q, answers[q.id]),
  }));
  const awarded = results.reduce((s, r) => s + r.result.awarded, 0);
  const max = results.reduce((s, r) => s + r.result.max, 0);
  const pct = max ? Math.round((awarded / max) * 100) : 0;

  mutate((state) => {
    const entry = state.topics[topic.id] ??= ensureTopic(topic.id);
    entry.exams ??= [];
    entry.exams.push({
      pct,
      awarded,
      max,
      at: new Date().toISOString(),
      seconds,
      questions: results.length,
      answers,
      needsReview: results.filter((r) => r.result.needsReview).length,
      fullExtended: results.some((r) => (r.question.extended || r.question.type === 'extended') && r.result.awarded === r.result.max),
    });
    entry.exams = entry.exams.slice(-10);
    logActivity({ topic: topic.id, questions: results.length, marks: awarded, xp: 20 + Math.min(60, awarded * 3), minutes: Math.max(1, Math.round(seconds / 60)) });
  });

  for (const r of results) {
    if (r.result.awarded < r.result.max) {
      recordMistake({
        topicId: topic.id,
        questionId: r.question.id,
        section: r.question.section,
        prompt: r.question.prompt,
        answer: r.answer,
        result: r.result,
        source: 'exam',
      });
    }
  }
  mutate(() => {});
  location.hash = `#/exam/${topic.id}/results`;
}

function renderExamResults(topic) {
  const ts = topicState(topic.id);
  const attempt = ts.exams?.[ts.exams.length - 1];
  if (!attempt) {
    return emptyState({ title: 'No exam attempt yet', text: 'Try the questions to get a marked response.', action: `<a class="btn btn--primary" href="#/exam/${topic.id}">Start exam practice</a>` });
  }
  const results = topic.exam.map((q) => ({ question: q, answer: attempt.answers?.[q.id] ?? '', result: markQuestion(q, attempt.answers?.[q.id] ?? '') }));
  const mastery = computeMastery(topic, ts, new Date());
  const pct = attempt.pct;
  const tone = pct >= 70 ? 'teal' : pct >= 50 ? 'amber' : 'brand';
  const weakest = [...results].sort((a, b) => (a.result.awarded / a.result.max) - (b.result.awarded / b.result.max))[0];

  return `<div class="quiz-shell">
    <div class="row row--between row--wrap" style="margin-bottom:14px">
      <a class="link-arrow" href="#/topic/${topic.id}">${icon('arrowLeft')} Back to topic</a>
      <span class="chip">${icon('exam')} Marked exam practice</span>
    </div>

    <div class="result-hero">
      ${ring(pct, { size: 130, stroke: 10, tone, label: `${pct}%`, sub: 'This attempt' })}
      <div>
        <div class="row row--wrap" style="gap:8px;margin-bottom:6px">${masteryPill(mastery.status)}<span class="pill pill--slate">${attempt.awarded}/${attempt.max} marks</span><span class="pill pill--slate">${Math.max(1, Math.round((attempt.seconds ?? 0) / 60))} min</span></div>
        <h2>${pct >= 70 ? 'Exam confident' : pct >= 50 ? 'Close, but marks are being lost' : 'You have found the gaps'}</h2>
        <p>Every question is broken into marking points. Read the missed points and the stronger answer, then try the question again in your own words.</p>
      </div>
    </div>

    <div style="margin-top:16px">
      ${returnCard(topic, pct, results, 'exam')}
    </div>

    <div class="stack" style="gap:16px;margin-top:16px">
      ${results.map(({ question, answer, result }, i) => `<section class="card">
        <div class="row row--between row--wrap" style="gap:8px;margin-bottom:8px">
          <div><div class="card__sub">Question ${i + 1} · ${esc(question.command ?? '')}</div><h3 style="font-size:1rem">${esc(question.prompt)}</h3></div>
          <span class="pill ${result.awarded === result.max ? 'pill--teal' : result.awarded ? 'pill--amber' : 'pill--coral'}">${result.awarded}/${result.max}</span>
        </div>
        <div class="model-answer" style="margin-bottom:10px"><div class="model-answer__label">Your answer</div>${esc(answer || 'No answer given')}</div>
        ${renderResult(result, question)}
        ${question.guide ? `<p class="tiny muted" style="margin-top:8px"><strong>Exam technique:</strong> ${esc(question.guide)}</p>` : ''}
      </section>`).join('')}
    </div>

    ${weakest ? `<div class="card card--tint" style="margin-top:16px">
      <div class="card__title" style="margin-bottom:4px">Best next move</div>
      <p class="small muted">Your weakest question was on ${esc(weakest.question.section ? topic.sections.find((s) => s.id === weakest.question.section)?.title : 'this topic')}. Revisit that section before another exam attempt.</p>
      <div class="row row--wrap" style="gap:8px">
        <a class="btn btn--primary" href="#/learn/${topic.id}/${sectionIndex(topic, weakest.question.section)}">Revisit the section</a>
        <a class="btn btn--ghost" href="#/check/${topic.id}">Retake Skills Check</a>
        <a class="btn btn--ghost" href="#/exam/${topic.id}">Try again</a>
      </div>
    </div>` : ''}

    <div class="row" style="justify-content:center;margin:20px 0">
      <a class="btn btn--ghost" href="#/topic/${topic.id}">Back to topic</a>
    </div>
  </div>`;
}
