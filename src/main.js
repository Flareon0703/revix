/**
 * REVIX — application shell, router, tutor panel and event wiring.
 */

import {
  initStore, store, activeProfile, subscribe, topicState, mutate, logActivity,
} from './store.js';
import { allTopics, topicById, subjectById } from './curriculum.js';
import {
  svgDefs, icon, esc, toast, avatar, confettiBurst, openModal, closeModal, rerender,
} from './ui.js';
import { levelInfo, dayKey } from './engines/progress.js';
import { recommendNext } from './engines/recommend.js';
import { markQuestion } from './engines/marking.js';
import { readGeminiKey, geminiKeyStatus } from './engines/api-key.js';
import { planTutorReply, resolveTutorReply } from './engines/tutor-service.js';
import { isDue } from './engines/srs.js';

import { render as dashboardView, bind as dashboardBind } from './views/dashboard.js';
import { renderSubjects, bindSubjects, renderSubject } from './views/subjects.js';
import { render as topicView, bind as topicBind } from './views/topic.js';
import { render as lessonView, bind as lessonBind } from './views/lesson.js';
import { renderSkills, bindSkills, bindSkillsResults, renderExam, bindExam } from './views/assess.js';
import {
  renderHub, renderFlashcards, bindFlashcards, renderQuickfire, bindQuickfire,
  bindQuickfireSummary, renderMixed, bindMixed, renderMistakes, bindMistakes,
  renderLastMinute, bindLastMinute,
} from './views/revise.js';
import { render as progressView } from './views/progress.js';
import {
  renderSettings, bindSettings, renderCurriculum, bindCurriculum,
  renderOnboarding, bindOnboarding,
} from './views/settings.js';
import { renderAnswer, readAnswer, bindAnswerInput, renderResult } from './views/question.js';

const app = document.getElementById('app');

const NAV = [
  { id: 'dashboard', label: 'Dashboard', href: '#/dashboard', icon: 'home', short: 'Home' },
  { id: 'subjects', label: 'Subjects', href: '#/subjects', icon: 'book', short: 'Subjects' },
  { id: 'revise', label: 'Revision', href: '#/revise', icon: 'layers', short: 'Revise' },
  { id: 'progress', label: 'Progress', href: '#/progress', icon: 'chart', short: 'Progress' },
  { id: 'settings', label: 'Settings', href: '#/settings', icon: 'settings', short: 'Settings' },
];

let lastPath = null;
let tutorOpen = false;
let tutorContext = { topicId: null, question: null };
let tutorQuiz = null;
let tutorBusy = false;

/* ---------------- routing ---------------- */

function parseRoute() {
  const raw = (location.hash || '#/dashboard').replace(/^#\/?/, '');
  const parts = raw.split('/').filter(Boolean).map(decodeURIComponent);
  const [a, b, c] = parts;
  if (!a || a === 'dashboard') return { name: 'dashboard', params: {}, nav: 'dashboard', crumb: ['Dashboard'] };
  if (a === 'subjects') return { name: 'subjects', params: {}, nav: 'subjects', crumb: ['Subjects'] };
  if (a === 'subject') {
    const subject = subjectById(b);
    return { name: 'subject', params: { subjectId: b }, nav: 'subjects', crumb: ['Subjects', subject.name] };
  }
  if (a === 'topic') {
    const topic = topicById(b, store.state);
    return { name: 'topic', params: { topicId: b }, nav: 'subjects', crumb: ['Subjects', topic?.subjectName ?? 'Topic'], topicId: b };
  }
  if (a === 'learn') {
    const topic = topicById(b, store.state);
    return { name: 'learn', params: { topicId: b, index: c ?? '0' }, nav: 'subjects', crumb: ['Subjects', topic?.title ?? 'Lesson'], topicId: b };
  }
  if (a === 'check') {
    const topic = topicById(b, store.state);
    return { name: 'check', params: { topicId: b, qIndex: c ?? '0' }, nav: 'subjects', crumb: ['Skills Check', topic?.title ?? ''], topicId: b };
  }
  if (a === 'exam') {
    const topic = topicById(b, store.state);
    return { name: 'exam', params: { topicId: b, qIndex: c ?? '0' }, nav: 'subjects', crumb: ['Exam practice', topic?.title ?? ''], topicId: b };
  }
  if (a === 'revise') {
    if (b === 'flashcards') {
      const topic = c ? topicById(c, store.state) : null;
      return { name: 'flashcards', params: { topicId: c ?? null }, nav: 'revise', crumb: ['Revision', topic ? topic.title : 'Flashcards'], topicId: c ?? null };
    }
    if (b === 'quickfire') return { name: 'quickfire', params: { topicId: c ?? null }, nav: 'revise', crumb: ['Revision', 'Quick-fire recall'], topicId: c ?? null };
    if (b === 'mixed') return { name: 'mixed', params: {}, nav: 'revise', crumb: ['Revision', 'Mixed revision'] };
    if (b === 'mistakes') return { name: 'mistakes', params: {}, nav: 'revise', crumb: ['Revision', 'Mistake review'] };
    if (b === 'lastminute') {
      const topic = c ? topicById(c, store.state) : null;
      return { name: 'lastminute', params: { topicId: c ?? null }, nav: 'revise', crumb: ['Revision', 'Last-minute'], topicId: c ?? null };
    }
    return { name: 'revise', params: {}, nav: 'revise', crumb: ['Revision'] };
  }
  if (a === 'progress') return { name: 'progress', params: {}, nav: 'progress', crumb: ['Progress'] };
  if (a === 'curriculum') return { name: 'curriculum', params: {}, nav: 'subjects', crumb: ['Curriculum'] };
  if (a === 'settings') return { name: 'settings', params: {}, nav: 'settings', crumb: ['Settings'] };
  return { name: 'dashboard', params: {}, nav: 'dashboard', crumb: ['Dashboard'] };
}

function resolveView(route) {
  const s = store.state;
  switch (route.name) {
    case 'dashboard':
      return { html: dashboardView(), bind: dashboardBind };
    case 'subjects':
      return { html: renderSubjects(), bind: bindSubjects };
    case 'subject':
      return { html: renderSubject(route.params), bind: null };
    case 'topic':
      return { html: topicView(route.params), bind: topicBind };
    case 'learn':
      return { html: lessonView(route.params), bind: lessonBind };
    case 'check': {
      const results = route.params.qIndex === 'results';
      return { html: renderSkills(route.params), bind: results ? bindSkillsResults : bindSkills };
    }
    case 'exam':
      return { html: renderExam(route.params), bind: bindExam };
    case 'revise':
      return { html: renderHub(), bind: null };
    case 'flashcards':
      return { html: renderFlashcards(route.params), bind: bindFlashcards };
    case 'quickfire':
      return {
        html: renderQuickfire(route.params),
        bind: (root) => { bindQuickfire(root); bindQuickfireSummary(root); },
      };
    case 'mixed':
      return { html: renderMixed(), bind: bindMixed };
    case 'mistakes':
      return { html: renderMistakes(), bind: bindMistakes };
    case 'lastminute':
      return { html: renderLastMinute(route.params), bind: bindLastMinute };
    case 'progress':
      return { html: progressView(), bind: null };
    case 'curriculum':
      return { html: renderCurriculum(), bind: bindCurriculum };
    case 'settings':
      return { html: renderSettings(), bind: bindSettings };
    default:
      return { html: dashboardView(), bind: dashboardBind };
  }
}

function renderRoute() {
  document.dispatchEvent(new CustomEvent('revix:route'));
  closeModal();

  if (!activeProfile()) {
    app.className = '';
    app.innerHTML = renderOnboarding();
    bindOnboarding(app);
    return;
  }

  ensureShell();
  const route = parseRoute();
  const path = location.hash || '#/dashboard';
  const content = document.getElementById('content');
  const view = resolveView(route);
  content.innerHTML = view.html;
  try {
    view.bind?.(content, route.params);
  } catch (error) {
    console.error('REVIX view error', error);
    content.innerHTML = `<div class="card"><h2>Something went wrong on this page</h2><p class="muted small">The rest of REVIX is still safe. Try going back to the dashboard.</p><a class="btn btn--primary" href="#/dashboard">Dashboard</a></div>`;
  }

  updateChrome(route);
  if (route.topicId) tutorContext.topicId = route.topicId;
  if (route.name !== 'learn' && route.name !== 'check' && route.name !== 'exam') tutorContext.question = null;

  if (path !== lastPath) {
    lastPath = path;
    window.scrollTo(0, 0);
    requestAnimationFrame(() => window.scrollTo(0, 0));
    setTimeout(() => window.scrollTo(0, 0), 0);
  }
  if (tutorOpen) renderTutorPanel();
}

function ensureShell() {
  if (document.getElementById('content')) return;
  app.className = '';
  app.innerHTML = `${svgDefs()}
    <div class="shell">
      <aside class="sidebar">
        <a class="logo" href="#/dashboard" style="text-decoration:none">
          <span class="logo__mark" aria-hidden="true"></span>
          <span class="logo__word">REVIX</span>
        </a>
        <nav class="nav" aria-label="Main navigation">
          ${NAV.map((item) => `<a class="nav__item" data-nav="${item.id}" href="${item.href}">${icon(item.icon)}<span>${item.label}</span>${item.id === 'revise' ? '<span class="nav__count" data-due-count hidden></span>' : ''}</a>`).join('')}
          <div class="nav__label">Curriculum</div>
          <a class="nav__item" data-nav="curriculum" href="#/curriculum">${icon('book')}<span>School curriculum</span></a>
        </nav>
        <div class="sidebar__foot">
          <div class="mini-level" id="mini-level"></div>
        </div>
      </aside>

      <div class="main">
        <header class="topbar">
          <div class="topbar__crumb" id="topbar-crumb"></div>
          <div class="topbar__spacer"></div>
          <span class="topbar__streak" id="topbar-streak">${icon('flame')} <span>0</span></span>
          <button class="btn btn--sm btn--soft topbar__ask" id="topbar-ask">${icon('sparkles')} Ask REVIX</button>
          <a href="#/settings" id="topbar-avatar" aria-label="Open settings"></a>
        </header>
        <main id="content" class="content" tabindex="-1"></main>
      </div>

      <nav class="bottomnav" aria-label="Mobile navigation">
        ${NAV.map((item) => `<a data-nav="${item.id}" href="${item.href}">${icon(item.icon)}<span>${item.short}</span></a>`).join('')}
      </nav>
    </div>

    <button class="tutor-fab" id="tutor-fab" aria-label="Open the REVIX tutor">
      ${icon('sparkles')} <span>Ask REVIX</span>
    </button>
    <div class="tutor-panel hidden" id="tutor-panel" role="dialog" aria-modal="false" aria-label="REVIX tutor"></div>
  `;

  document.getElementById('tutor-fab').addEventListener('click', () => toggleTutor());
  document.getElementById('topbar-ask').addEventListener('click', () => toggleTutor());
}

function updateChrome(route) {
  document.querySelectorAll('[data-nav]').forEach((el) => {
    el.classList.toggle('is-active', el.dataset.nav === route.nav || (route.nav === 'subjects' && el.dataset.nav === 'curriculum' && route.name === 'curriculum'));
  });
  const crumb = document.getElementById('topbar-crumb');
  if (crumb) crumb.innerHTML = route.crumb.filter(Boolean).map((c, i) => i === 0 ? esc(c) : `<strong>${esc(c)}</strong>`).join(`<span>${icon('chevronRight')}</span>`);

  const state = store.state;
  const info = levelInfo(state.xp ?? 0);
  const mini = document.getElementById('mini-level');
  if (mini) {
    mini.innerHTML = `<div class="mini-level__row">
      <span class="mini-level__lvl">${info.level}</span>
      <span><span class="mini-level__title">Level</span><span class="mini-level__name">${esc(info.title)}</span></span>
    </div>
    <div class="mini-level__bar"><span style="width:${info.pct}%"></span></div>
    <div class="mini-level__meta"><span>${state.xp ?? 0} XP</span><span>${info.needed} to next</span></div>`;
  }
  const streak = document.getElementById('topbar-streak');
  if (streak) streak.querySelector('span').textContent = state.streak?.current ?? 0;
  const profile = activeProfile();
  const avatarSlot = document.getElementById('topbar-avatar');
  if (avatarSlot && profile) avatarSlot.innerHTML = avatar(profile.name, profile.accent);

  const due = allTopics(state).reduce((sum, topic) => sum + topic.flashcards.filter((c) => {
    const card = state.cards?.[c.id];
    return card && isDue(card);
  }).length, 0);
  const badge = document.querySelector('[data-due-count]');
  if (badge) {
    badge.hidden = due === 0;
    badge.textContent = due > 99 ? '99+' : String(due);
  }
}

/* ---------------- tutor ---------------- */

function toggleTutor() {
  tutorOpen = !tutorOpen;
  const panel = document.getElementById('tutor-panel');
  if (!panel) return;
  panel.classList.toggle('hidden', !tutorOpen);
  if (tutorOpen) {
    renderTutorPanel();
    setTimeout(() => document.getElementById('tutor-input')?.focus(), 60);
  }
}

function closeTutor() {
  tutorOpen = false;
  document.getElementById('tutor-panel')?.classList.add('hidden');
}

function tutorMessages() {
  return store.state.tutor ?? [];
}

function pushTutor(role, text, extra = {}) {
  mutate((state) => {
    state.tutor ??= [];
    state.tutor.push({ role, text, at: new Date().toISOString(), ...extra });
    state.tutor = state.tutor.slice(-30);
  });
}

function renderTutorPanel() {
  const panel = document.getElementById('tutor-panel');
  if (!panel) return;
  const topic = tutorContext.topicId ? topicById(tutorContext.topicId, store.state) : null;
  const messages = tutorMessages();
  const geminiOn = geminiKeyStatus().active;
  const suggestions = topic
    ? ['Explain this simply', 'Give me an example', 'Quiz me', 'What should I learn next?']
    : ['What should I learn next?', 'How do I revise?'];

  panel.innerHTML = `
    <div class="tutor-head">
      <span class="tutor-head__avatar">${icon('sparkles')}</span>
      <div style="flex:1;min-width:0">
        <b>REVIX Tutor</b>
        <span>${topic ? esc(topic.title) : 'Grounded in your lessons'}</span>
      </div>
      <button id="tutor-close" aria-label="Close tutor">${icon('close')}</button>
    </div>
    <div class="tutor-log" id="tutor-log">
      ${!messages.length ? `<div class="tutor-msg tutor-msg--bot">Hi. I’m your REVIX tutor. I can explain an idea, give an example, break down a method or quiz you on ${topic ? `“${esc(topic.title)}”` : 'a topic you open'}.
<span class="cite">I work from your lesson content. I do not invent facts or give away answers.</span></div>` : ''}
      ${messages.map((m) => `<div class="tutor-msg tutor-msg--${m.role === 'user' ? 'user' : 'bot'}">${esc(m.text)}${m.cite ? `<span class="cite">${esc(m.cite)}</span>` : ''}</div>`).join('')}
      ${tutorBusy ? '<div class="tutor-msg tutor-msg--bot">Thinking…</div>' : ''}
      ${tutorQuiz ? tutorQuizHtml(tutorQuiz) : ''}
    </div>
    <div class="tutor-chips">
      ${suggestions.map((s) => `<button data-chip="${esc(s)}" ${tutorBusy ? 'disabled' : ''}>${esc(s)}</button>`).join('')}
    </div>
    <form class="tutor-form" id="tutor-form">
      <input id="tutor-input" class="input" placeholder="Ask about this topic…" autocomplete="off" aria-label="Message the tutor" ${tutorBusy ? 'disabled' : ''}>
      <button type="submit" aria-label="Send message" ${tutorBusy ? 'disabled' : ''}>${icon('send')}</button>
    </form>
    <div class="tutor-note">${geminiOn ? 'Gemini connected · grounded in this lesson · local for hints and quizzes' : 'Built-in tutor · answers from your REVIX lessons'}</div>`;

  panel.querySelector('#tutor-close').addEventListener('click', closeTutor);
  panel.querySelector('#tutor-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const input = panel.querySelector('#tutor-input');
    sendTutorMessage(input.value, topic);
    input.value = '';
  });
  panel.querySelectorAll('[data-chip]').forEach((btn) => btn.addEventListener('click', () => {
    sendTutorMessage(btn.dataset.chip, topic);
  }));

  if (tutorQuiz) {
    const scope = panel.querySelector('[data-tutor-quiz]');
    if (scope) {
      const q = tutorQuiz.question;
      bindAnswerInput(scope, q);
      scope.querySelector('[data-tutor-check]')?.addEventListener('click', () => {
        const response = readAnswer(scope, q);
        const empty = Array.isArray(response) ? !response.length : !String(response).trim();
        if (empty) return;
        const result = markQuestion(q, response);
        tutorQuiz.answered = true;
        tutorQuiz.result = result;
        pushTutor('bot', result.correct
          ? `Correct. ${q.explain ?? ''}`
          : `Not quite. ${q.explain ?? `The answer is ${q.type === 'mcq' ? q.options[q.answer] : q.answer}.`} Ask me to explain the idea if you want to see why.`);
        renderTutorPanel();
      });
    }
  }

  const log = document.getElementById('tutor-log');
  if (log) log.scrollTop = log.scrollHeight;
}

function tutorQuizHtml(state) {
  const q = state.question;
  return `<div class="card" style="padding:12px;background:var(--surface-2)" data-tutor-quiz>
    <div class="tiny muted" style="font-weight:700;letter-spacing:.08em;text-transform:uppercase;margin-bottom:5px">Practice question</div>
    <div style="font-weight:600;font-size:.85rem;margin-bottom:8px">${esc(q.prompt)}</div>
    ${state.answered ? '' : renderAnswer(q, { compact: true })}
    ${state.answered
      ? renderResult(state.result, q, { showModel: true })
      : `<div class="row" style="gap:6px;margin-top:8px"><button class="btn btn--sm btn--primary" data-tutor-check>Check answer</button></div>`}
  </div>`;
}

async function sendTutorMessage(raw, topic) {
  const text = String(raw ?? '').trim();
  if (!text || tutorBusy) return;
  pushTutor('user', text);
  const activeQuestion = tutorContext.question;
  const recommendations = recommendNext(store.state, allTopics(store.state), { limit: 2 });
  const apiKey = readGeminiKey();
  const plan = planTutorReply({ message: text, topic, activeQuestion, recommendations, apiKey });
  if (plan.useGemini) {
    tutorBusy = true;
    renderTutorPanel();
  }
  let reply;
  try {
    reply = await resolveTutorReply({ message: text, topic, activeQuestion, plan, apiKey });
  } finally {
    tutorBusy = false;
  }
  pushTutor('bot', reply.text, { cite: reply.cite ?? null });
  tutorQuiz = reply.quiz ? { question: reply.quiz, answered: false, result: null } : null;
  renderTutorPanel();
}

/* ---------------- events ---------------- */

subscribe((type, payload) => {
  if (type === 'achievement') {
    toast(`Achievement unlocked: <strong>${esc(payload.name)}</strong> +50 XP`, { tone: 'xp' });
    confettiBurst();
  } else if (type === 'level') {
    toast(`Level ${payload.level} reached · <strong>${esc(payload.title)}</strong>`, { tone: 'xp' });
    confettiBurst();
  } else if (type === 'xp') {
    toast(`+${payload.amount} XP${payload.label ? ` · ${esc(payload.label)}` : ''}`, { tone: 'xp' });
  } else if (type === 'change') {
    updateChrome(parseRoute());
  }
});

document.addEventListener('revix:rerender', renderRoute);
document.addEventListener('revix:route', () => {
  if (tutorQuiz) tutorQuiz = null;
});
document.addEventListener('revix:boot', () => {
  initStore();
  lastPath = null;
  ensureShell();
  renderRoute();
});
document.addEventListener('revix:lesson-complete', () => {
  toast('Lesson complete. The Skills Check is the next evidence.', { tone: 'xp' });
  confettiBurst();
});
document.addEventListener('revix:tutor-context', (event) => {
  tutorContext = { topicId: event.detail.topicId ?? tutorContext.topicId, question: event.detail.question ?? null };
  tutorOpen = true;
  document.getElementById('tutor-panel')?.classList.remove('hidden');
  renderTutorPanel();
  setTimeout(() => document.getElementById('tutor-input')?.focus(), 80);
});
document.addEventListener('click', (event) => {
  const target = event.target.closest('[data-tutor-topic]');
  if (target) {
    tutorContext = { topicId: target.dataset.tutorTopic, question: null };
    tutorOpen = true;
    document.getElementById('tutor-panel')?.classList.remove('hidden');
    renderTutorPanel();
    setTimeout(() => document.getElementById('tutor-input')?.focus(), 80);
  }
});
window.addEventListener('hashchange', renderRoute);

/* ---------------- boot ---------------- */

function boot() {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  initStore();
  if (!activeProfile()) {
    renderRoute();
    return;
  }
  ensureShell();
  renderRoute();
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    const hadController = Boolean(navigator.serviceWorker.controller);
    let reloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || reloading) return;
      reloading = true;
      location.reload();
    });
    navigator.serviceWorker.register('./service-worker.js').catch(() => {});
  }
}

boot();
