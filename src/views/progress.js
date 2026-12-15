import {
  esc, icon, ring, progressBar, masteryPill, pageHead, stat, formatDate, formatMinutes, subjectIcon, plural,
} from '../ui.js';
import { store, activeProfile, masteryOf } from '../store.js';
import { SUBJECTS, lessonTopics } from '../curriculum.js';
import { levelInfo, ACHIEVEMENTS, dayKey, weekDays, DAY_MS } from '../engines/progress.js';
import { STATUS_ORDER, masteryDistribution } from '../engines/mastery.js';
import { retentionEstimate } from '../engines/srs.js';

export function render() {
  const state = store.state;
  const profile = activeProfile();
  const topics = lessonTopics(state);
  const info = levelInfo(state.xp ?? 0);
  const mastery = topics.map((t) => ({ topic: t, m: masteryOf(t) }));
  const dist = masteryDistribution(mastery.map((m) => ({ status: m.m.status })));
  const studied = mastery.filter((m) => m.m.status !== 'not-started');
  const overall = studied.length ? Math.round(studied.reduce((s, m) => s + m.m.score, 0) / studied.length) : 0;

  const allCards = Object.values(state.cards ?? {});
  const retention = retentionEstimate(allCards);
  const totalQuestions = Object.values(state.activity ?? {}).reduce((s, d) => s + (d.questions ?? 0), 0);
  const totalCards = Object.values(state.activity ?? {}).reduce((s, d) => s + (d.cards ?? 0), 0);
  const totalMinutes = Object.values(state.activity ?? {}).reduce((s, d) => s + (d.minutes ?? 0), 0);

  const bestSkills = mastery.reduce((best, m) => (m.m.evidence.bestSkillsPct ?? 0) > (best?.pct ?? 0) ? { ...m, pct: m.m.evidence.bestSkillsPct } : best, null);
  const bestExam = mastery.reduce((best, m) => (m.m.evidence.bestExamPct ?? 0) > (best?.pct ?? 0) ? { ...m, pct: m.m.evidence.bestExamPct } : best, null);
  const bestDay = Object.entries(state.activity ?? {}).sort((a, b) => (b[1].xp ?? 0) - (a[1].xp ?? 0))[0];

  const examHistory = mastery
    .flatMap((m) => (state.topics[m.topic.id]?.exams ?? []).map((a) => ({ topic: m.topic, ...a })))
    .sort((a, b) => new Date(b.at) - new Date(a.at))
    .slice(0, 8);

  // 12-week heatmap aligned to Monday
  const today = new Date();
  const end = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const start = new Date(end.getTime() - 83 * DAY_MS);
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  const cells = [];
  for (let d = new Date(start); d <= end; d = new Date(d.getTime() + DAY_MS)) {
    const key = dayKey(d);
    const day = state.activity?.[key];
    const xp = day?.xp ?? 0;
    const level = xp === 0 ? 0 : xp < 40 ? 1 : xp < 100 ? 2 : xp < 200 ? 3 : 4;
    cells.push({ key, level, xp });
  }

  const subjectStats = SUBJECTS
    .map((subject) => ({ subject, items: mastery.filter((m) => m.topic.subject === subject.id) }))
    .filter((x) => x.items.length)
    .map((x) => ({
      subject: x.subject,
      avg: Math.round(x.items.reduce((s, m) => s + m.m.score, 0) / x.items.length),
      mastered: x.items.filter((m) => m.m.status === 'mastered').length,
      total: x.items.length,
    }))
    .sort((a, b) => b.avg - a.avg);

  return `
  ${pageHead('Progress', 'Your learning evidence', 'Mastery, retention and activity — all from evidence, never from time spent.', `<a class="btn btn--ghost" href="#/settings">${icon('settings')} Settings</a>`)}

  <div class="grid" style="grid-template-columns:1.4fr .9fr">
    <section class="hero" style="padding:26px">
      <div class="hero__grid"></div>
      <div class="hero__inner" style="gap:20px">
        <div>
          <span class="eyebrow" style="color:#c7ff6b">Level ${info.level} · ${esc(info.title)}</span>
          <h1 style="font-size:1.8rem">${esc(profile?.name ?? 'Learner')}</h1>
          <p style="margin-top:6px">${state.xp ?? 0} XP earned · ${levelInfo(state.xp ?? 0).needed} XP to level ${info.level + 1}</p>
          <div style="margin-top:14px;max-width:360px">
            <div class="progress" style="background:rgba(255,255,255,.16)"><span style="width:${info.pct}%;background:var(--grad-brand)"></span></div>
          </div>
          <div class="dash-hero__stats">
            <div class="dash-hero__stat"><b>${state.streak?.best ?? 0}</b><span>Best streak</span></div>
            <div class="dash-hero__stat"><b>${formatMinutes(totalMinutes)}</b><span>Learning time</span></div>
            <div class="dash-hero__stat"><b>${totalQuestions}</b><span>Questions answered</span></div>
          </div>
        </div>
        <div>${ring(overall, { size: 128, stroke: 10, label: `${overall}%`, sub: 'Average mastery', dark: true })}</div>
      </div>
    </section>

    <section class="card">
      <div class="card__head"><div><div class="card__title">Mastery mix</div><div class="card__sub">${plural(studied.length, 'topic')} with evidence</div></div></div>
      <div class="stack" style="gap:10px">
        ${STATUS_ORDER.map((s) => {
          const colors = { 'not-started': '#a5a3bb', learning: '#3b82f6', developing: '#f59e0b', 'nearly-mastered': '#f97316', mastered: '#0fae9c' };
          const pct = topics.length ? (dist[s] / topics.length) * 100 : 0;
          return `<div>
            <div class="row row--between" style="font-size:.78rem;margin-bottom:4px"><span class="m-${s} mpill">${esc(s.replace('-', ' '))}</span><strong>${dist[s]}</strong></div>
            <div class="progress progress--thin"><span style="width:${pct}%;background:${colors[s]}"></span></div>
          </div>`;
        }).join('')}
      </div>
      <hr class="divider">
      <div class="row row--between">
        <span class="small muted">Estimated retention</span>
        <strong>${retention == null ? 'Not enough reviews' : `${retention}%`}</strong>
      </div>
      <p class="tiny muted" style="margin:4px 0 0">Built from how confidently you rated mature flashcards. It is an estimate, not a guarantee.</p>
    </section>
  </div>

  <div class="grid grid--4" style="margin-top:16px">
    ${stat('Best Skills Check', bestSkills ? `${bestSkills.pct}%` : '—', bestSkills ? bestSkills.topic.title : 'No attempt yet', 'target')}
    ${stat('Best exam practice', bestExam ? `${bestExam.pct}%` : '—', bestExam ? bestExam.topic.title : 'No attempt yet', 'exam')}
    ${stat('Flashcard reviews', String(totalCards), 'Every review is scheduled evidence', 'layers')}
    ${stat('Best day', bestDay ? `${bestDay[1].xp} XP` : '—', bestDay ? formatDate(bestDay[0]) : 'Start today', 'bolt')}
  </div>

  <div class="grid" style="grid-template-columns:1.3fr .9fr;margin-top:20px">
    <section class="card">
      <div class="card__head"><div><div class="card__title">Subject mastery</div><div class="card__sub">Average evidence score by subject</div></div></div>
      <div class="leader">
        ${subjectStats.map((s) => `<div class="leader__row ${s.subject.tone}">
          <span class="row" style="gap:8px;min-width:0">${subjectIcon(s.subject)}<span style="min-width:0"><strong style="display:block;font-size:.84rem;font-weight:600">${esc(s.subject.name)}</strong><span class="tiny muted">${s.mastered} of ${s.total} mastered</span></span></span>
          <span class="leader__bar"><span style="width:${s.avg}%"></span></span>
          <span class="leader__val">${s.avg}%</span>
        </div>`).join('') || '<p class="small muted">No subject evidence yet.</p>'}
      </div>
    </section>

    <section class="card">
      <div class="card__head"><div><div class="card__title">Activity</div><div class="card__sub">Last 12 weeks</div></div></div>
      <div class="heat" aria-label="Daily XP heatmap">
        ${cells.map((c) => `<span class="heat__cell ${c.level ? `l${c.level}` : ''}" title="${c.key}: ${c.xp} XP"></span>`).join('')}
      </div>
      <div class="heat-legend"><span>Less</span>${[0, 1, 2, 3, 4].map((l) => `<span class="heat__cell ${l ? `l${l}` : ''}"></span>`).join('')}<span>More</span></div>
      <p class="tiny muted" style="margin:8px 0 0">Empty days are rest days. They do not remove progress.</p>
    </section>
  </div>

  <section class="card" style="margin-top:20px">
    <div class="card__head"><div><div class="card__title">Exam practice history</div><div class="card__sub">Every marked attempt, newest first</div></div><a class="link-arrow" href="#/subjects">Practise more</a></div>
    ${examHistory.length ? `<div style="overflow-x:auto">
      <table class="curr-table">
        <thead><tr><th>Topic</th><th>Score</th><th class="num">Marks</th><th class="num">Time</th><th class="num">Date</th></tr></thead>
        <tbody>
          ${examHistory.map((a) => `<tr>
            <td><a href="#/topic/${a.topic.id}">${esc(a.topic.title)}</a><div class="tiny muted">${esc(a.topic.subjectName)}</div></td>
            <td><span class="pill ${a.pct >= 70 ? 'pill--teal' : a.pct >= 50 ? 'pill--amber' : 'pill--coral'}">${a.pct}%</span></td>
            <td class="num">${a.awarded}/${a.max}</td>
            <td class="num">${a.seconds ? `${Math.max(1, Math.round(a.seconds / 60))} min` : '—'}</td>
            <td class="num">${esc(formatDate(a.at, { short: true }))}</td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>` : `<p class="small muted" style="margin:0">No exam attempts yet. Exam practice is part of the mastery path, not an optional extra.</p>`}
  </section>

  <section style="margin-top:20px">
    <div class="section__head"><h2>Achievements</h2><span class="tiny muted">${Object.keys(state.achievements ?? {}).length} of ${ACHIEVEMENTS.length} unlocked</span></div>
    <div class="ach-grid">
      ${ACHIEVEMENTS.map((a) => {
        const at = state.achievements?.[a.id];
        return `<div class="ach-card ${at ? '' : 'is-locked'}">
          <div class="ach-card__top"><span class="ach__medal ach__medal--${a.tone}">${icon(at ? 'trophy' : 'lock')}</span><h4>${esc(a.name)}</h4></div>
          <p>${esc(a.desc)}</p>
          ${at ? `<span class="ach-card__date">Unlocked ${esc(formatDate(at, { short: true }))}</span>` : '<span class="tiny muted">Locked</span>'}
        </div>`;
      }).join('')}
    </div>
  </section>

  <section class="card" style="margin-top:20px">
    <div class="card__head"><div><div class="card__title">This week</div><div class="card__sub">Consistency without pressure</div></div></div>
    <div class="week-chart" style="height:110px">
      ${weekDays(new Date(), state).map((d) => {
        const max = Math.max(10, ...weekDays(new Date(), state).map((x) => x.xp));
        return `<div class="week-chart__col">
          <div class="week-chart__bar ${d.active ? 'is-on' : ''} ${d.isToday ? 'is-today' : ''}" style="height:${Math.max(4, (d.xp / max) * 84)}px"></div>
          <span class="week-chart__label">${d.label}</span>
        </div>`;
      }).join('')}
    </div>
  </section>`;
}
