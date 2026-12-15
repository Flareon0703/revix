import {
  esc, icon, ring, masteryPill, progressBar, subjectIcon, stat, emptyState,
  relativeDay, formatDate, rerender,
} from '../ui.js';
import { store, activeProfile, claimMission, claimChallenge, masteryOf } from '../store.js';
import { SUBJECTS, allTopics, lessonTopics, subjectById } from '../curriculum.js';
import { levelInfo, dailyMissions, weeklyChallenge, weekDays, todayStats, ACHIEVEMENTS, dayKey } from '../engines/progress.js';
import { recommendNext } from '../engines/recommend.js';
import { isDue, dueLabel } from '../engines/srs.js';
import { STATUS_ORDER, masteryDistribution } from '../engines/mastery.js';

function greeting(date = new Date()) {
  const h = date.getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

function subjectProgress(subject, state, topics) {
  const items = topics.filter((t) => t.subject === subject.id && !t.outline);
  if (!items.length) return { total: 0, mastered: 0, avg: 0, items };
  const mastery = items.map((t) => masteryOf(t));
  return {
    total: items.length,
    mastered: mastery.filter((m) => m.status === 'mastered').length,
    avg: Math.round(mastery.reduce((sum, m) => sum + m.score, 0) / items.length),
    items,
  };
}

export function render() {
  const state = store.state;
  const profile = activeProfile();
  const topics = allTopics(state);
  const lessons = lessonTopics(state);
  const info = levelInfo(state.xp ?? 0);
  const today = todayStats(state);
  const recs = recommendNext(state, lessons, { limit: 4 });
  const next = recs[0] ?? null;
  const missions = dailyMissions(state);
  const challenge = weeklyChallenge(state);
  const streak = state.streak?.current ?? 0;
  const week = weekDays(new Date(), state);
  const maxXp = Math.max(10, ...week.map((d) => d.xp));

  const allMastery = lessons.map((t) => ({ topic: t, m: masteryOf(t) }));
  const dist = masteryDistribution(allMastery.map((x) => ({ status: x.m.status })));
  const studied = allMastery.filter((x) => x.m.status !== 'not-started');
  const overall = studied.length
    ? Math.round(studied.reduce((sum, x) => sum + x.m.score, 0) / studied.length)
    : 0;
  const due = [];
  for (const { topic } of allMastery) {
    for (const card of topic.flashcards ?? []) {
      const c = state.cards?.[card.id];
      if (c && isDue(c)) due.push({ topic, card, due: c.due });
    }
  }
  due.sort((a, b) => new Date(a.due) - new Date(b.due));

  const mine = profile?.subjects ?? [];
  const librarySubjects = SUBJECTS
    .filter((s) => topics.some((t) => t.subject === s.id))
    .filter((s) => !mine.length || mine.includes(s.id));
  const unlocked = Object.entries(state.achievements ?? {})
    .sort((a, b) => new Date(b[1]) - new Date(a[1]));
  const achievementDefs = unlocked
    .map(([id, at]) => ({ ...ACHIEVEMENTS.find((a) => a.id === id), at }))
    .filter((a) => a.id);
  const nextLocked = ACHIEVEMENTS.find((a) => !state.achievements?.[a.id]);

  const heroNext = next
    ? `<div class="dash-hero__next">
        <span class="eyebrow">Next best step</span>
        <h3>${esc(next.title)}</h3>
        <p>${esc(next.why)}</p>
        <a class="btn btn--sm btn--white" href="${next.href}">${esc(next.action)} ${icon('arrowRight')}</a>
      </div>`
    : `<div class="dash-hero__next">
        <span class="eyebrow">Next best step</span>
        <h3>Keep everything fresh</h3>
        <p>A short mixed revision session will protect what you have already learned.</p>
        <a class="btn btn--sm btn--white" href="#/revise/mixed">Start mixed revision ${icon('arrowRight')}</a>
      </div>`;

  return `
  <section class="hero dash-hero anim-in">
    <div class="hero__grid"></div>
    <div class="hero__inner">
      <div class="hero__copy">
        <span class="eyebrow" style="color:#c7ff6b">${esc(formatDate(new Date().toISOString(), { short: true }))} · ${esc(info.title)}</span>
        <h1 class="dash-hero__hello">${esc(greeting())}, <span>${esc(profile?.name ?? 'Learner')}</span>.</h1>
        <p class="dash-hero__sub">${next ? esc(next.why) : 'Small steps, repeated, become knowledge that stays.'}</p>
        <div class="dash-hero__stats">
          <div class="dash-hero__stat"><b>${state.xp ?? 0}</b><span>Total XP</span></div>
          <div class="dash-hero__stat"><b>${streak}</b><span>Day streak</span></div>
          <div class="dash-hero__stat"><b>${dist.mastered}</b><span>Topics mastered</span></div>
          <div class="dash-hero__stat"><b>${due.length}</b><span>Cards due</span></div>
        </div>
        <div class="hero__actions">
          ${next ? `<a class="btn btn--gradient" href="${next.href}">${esc(next.action)} ${icon('arrowRight')}</a>` : ''}
          <a class="btn btn--light" href="#/revise">Revision hub</a>
        </div>
      </div>
      <div class="dash-hero__ring">
        ${ring(info.pct, { size: 150, stroke: 11, label: `Lv ${info.level}`, sub: `${info.needed} XP to next`, dark: true })}
      </div>
      ${heroNext}
    </div>
  </section>

  <div class="grid grid--4" style="margin-top:16px">
    ${stat('Learning now', String(dist.learning + dist.developing), `${dist['nearly-mastered']} nearly mastered`, 'play')}
    ${stat('Average mastery', `${overall}%`, `${studied.length} of ${lessons.length} lessons started`, 'target')}
    ${stat('Today', `${today.xp ?? 0} XP`, `${today.sections ?? 0} sections · ${today.questions ?? 0} questions`, 'bolt')}
    ${stat('Weekly challenge', `${challenge.progress}/${challenge.target}`, challenge.claimed ? 'Complete this week' : `${challenge.pct}% there`, 'trophy')}
  </div>

  <div class="grid" style="grid-template-columns:1.55fr .95fr;margin-top:20px" id="dash-row">
    <div class="stack">
      <section>
        <div class="section__head"><h2>Recommended next</h2><a href="#/revise">See all revision</a></div>
        <div class="stack">
          ${recs.slice(1).map((rec, i) => `
            <a class="card card--interactive" href="${rec.href}" style="display:grid;grid-template-columns:auto 1fr auto;gap:14px;align-items:center;text-decoration:none;color:inherit">
              <span class="next-card__icon ${i === 0 ? '' : 'card--soft'}">${icon(rec.icon)}</span>
              <span style="min-width:0">
                <strong style="display:block;font-size:.95rem">${esc(rec.title)}</strong>
                <span class="muted tiny" style="display:block;margin-top:3px">${esc(rec.why)}</span>
              </span>
              <span class="link-arrow">${esc(rec.action)} ${icon('arrowRight')}</span>
            </a>`).join('') || `<a class="card card--interactive" href="#/revise/mixed" style="display:grid;grid-template-columns:auto 1fr auto;gap:14px;align-items:center;text-decoration:none;color:inherit">
              <span class="next-card__icon card--soft">${icon('refresh')}</span>
              <span><strong style="display:block;font-size:.95rem">Keep everything fresh</strong><span class="muted tiny" style="display:block;margin-top:3px">No urgent gaps. A short mixed session protects what you know.</span></span>
              <span class="link-arrow">Start ${icon('arrowRight')}</span>
            </a>`}
        </div>
      </section>

      <section>
        <div class="section__head"><h2>Your subjects</h2><a href="#/subjects">All ${SUBJECTS.length} subjects</a></div>
        <div class="subj-grid">
          ${librarySubjects.map((subject) => {
            const p = subjectProgress(subject, state, topics);
            const mapCount = topics.filter((t) => t.subject === subject.id && t.outline).length;
            return `<a class="subject-card ${subject.tone}" href="#/subject/${subject.id}">
              <div class="subject-card__top">
                ${subjectIcon(subject)}
                <div>
                  <div class="subject-card__name">${esc(subject.name)}</div>
                  <div class="subject-card__meta">${p.total ? `${p.mastered} of ${p.total} lessons mastered` : `${mapCount} topic map entries`}</div>
                </div>
              </div>
              <div class="subject-card__bar"><span style="width:${p.avg}%"></span></div>
              <div class="subject-card__foot"><span>${p.total ? `${p.avg}% average mastery` : 'Topic map only'}</span><span class="row" style="gap:4px">Open ${icon('chevronRight')}</span></div>
            </a>`;
          }).join('')}
          <a class="subject-card subject-card--soon" href="#/curriculum">
            <div class="subject-card__top">
              <span class="subj-icon" aria-hidden="true">${icon('book')}</span>
              <div>
                <div class="subject-card__name">School curriculum</div>
                <div class="subject-card__meta">${SUBJECTS.length} subjects loaded</div>
              </div>
            </div>
            <p class="tiny muted" style="margin:0">Your Key Stage 4 subject offer is loaded. Add your school’s topic lists in Curriculum.</p>
            <div class="subject-card__foot"><span>Manage curriculum</span>${icon('arrowRight')}</div>
          </a>
        </div>
      </section>

      <section class="card">
        <div class="card__head">
          <div><div class="card__title">Mastery map</div><div class="card__sub">Evidence across every topic you have started</div></div>
          <a class="link-arrow" href="#/progress">Progress ${icon('arrowRight')}</a>
        </div>
        <div class="mbar" aria-label="Mastery distribution">
          ${STATUS_ORDER.filter((s) => s !== 'not-started').map((s) => {
            const pct = studied.length ? (dist[s] / studied.length) * 100 : 0;
            const bg = { learning: '#3b82f6', developing: '#f59e0b', 'nearly-mastered': '#f97316', mastered: '#0fae9c' }[s];
            return `<span style="width:${pct}%;background:${bg}" title="${s}: ${dist[s]}"></span>`;
          }).join('')}
        </div>
        <div class="row row--wrap" style="gap:14px;margin-top:12px">
          ${STATUS_ORDER.filter((s) => s !== 'not-started').map((s) => `
            <span class="row tiny muted" style="gap:6px">
              <span style="width:8px;height:8px;border-radius:50%;background:${ { learning: '#3b82f6', developing: '#f59e0b', 'nearly-mastered': '#f97316', mastered: '#0fae9c' }[s]}"></span>
              ${dist[s]} ${esc(s.replace('-', ' '))}
            </span>`).join('')}
        </div>
        ${studied.length === 0 ? '<p class="tiny muted" style="margin:12px 0 0">No evidence yet. Finish a lesson, take a Skills Check, and this map will fill in.</p>' : ''}
      </section>
    </div>

    <aside class="stack">
      <section class="card">
        <div class="card__head">
          <div><div class="card__title">Today’s missions</div><div class="card__sub">Three small goals. No punishment for a day off.</div></div>
          <span class="pill pill--brand">${missions.filter((m) => m.done).length}/3</span>
        </div>
        ${missions.map((m) => `
          <div class="mission ${m.done ? 'is-done' : ''}">
            <span class="mission__check">${icon('check')}</span>
            <div style="min-width:0;flex:1">
              <div class="mission__label">${esc(m.label)}</div>
              <div class="tiny muted">${m.progress}/${m.target}</div>
            </div>
            ${m.done && !m.claimed
              ? `<button class="btn btn--sm btn--soft" data-claim="${m.id}">Claim +${m.xp}</button>`
              : `<span class="mission__xp">${m.claimed ? 'Claimed' : `+${m.xp} XP`}</span>`}
          </div>`).join('')}
      </section>

      <section class="card">
        <div class="card__head">
          <div><div class="card__title">Weekly challenge</div><div class="card__sub">${esc(challenge.label)}</div></div>
          ${icon('trophy', 'muted')}
        </div>
        ${progressBar(challenge.pct)}
        <div class="progress__meta"><span>${challenge.progress} / ${challenge.target}</span><span>${challenge.claimed ? 'Claimed' : `+${challenge.xp} XP`}</span></div>
        ${challenge.done && !challenge.claimed ? `<button class="btn btn--sm btn--soft btn--block" style="margin-top:10px" data-challenge="${challenge.week}">Claim weekly reward</button>` : ''}
      </section>

      <section class="card">
        <div class="card__head">
          <div><div class="card__title">Streak</div><div class="card__sub">${streak} ${streak === 1 ? 'day' : 'days'} in a row</div></div>
          <span class="streak-flame" aria-hidden="true">🔥</span>
        </div>
        <div class="streak-days">
          ${week.map((d) => `<span class="streak-day ${d.active ? 'is-on' : ''} ${d.isToday ? 'is-today' : ''}" title="${d.key}">${d.label}</span>`).join('')}
        </div>
        <p class="tiny muted" style="margin:10px 0 0">One rest day never resets your streak. Rest is part of learning.</p>
      </section>

      <section class="card">
        <div class="card__head">
          <div><div class="card__title">Due for review</div><div class="card__sub">${due.length ? `${due.length} cards ready` : 'Nothing due right now'}</div></div>
          ${icon('layers', 'muted')}
        </div>
        ${due.length ? `
          <div class="due-list">
            ${[...new Map(due.map((d) => [d.topic.id, d])).values()].slice(0, 4).map((d) => `
              <a class="due-row" href="#/revise/flashcards/${d.topic.id}" style="text-decoration:none;color:inherit">
                <span class="due-row__day">${icon('refresh')}</span>
                <span style="flex:1;min-width:0">
                  <strong style="display:block;font-size:.82rem">${esc(d.topic.title)}</strong>
                  <span class="tiny muted">${esc(dueLabel(d.due))}</span>
                </span>
                ${icon('chevronRight', 'muted')}
              </a>`).join('')}
          </div>`
        : `<p class="tiny muted" style="margin:0">Complete a lesson to unlock flashcards. REVIX will schedule them for you.</p>`}
      </section>

      <section class="card">
        <div class="card__head">
          <div><div class="card__title">Recent wins</div><div class="card__sub">${achievementDefs.length} unlocked</div></div>
          <a class="link-arrow" href="#/progress">All</a>
        </div>
        <div class="ach-strip">
          ${achievementDefs.slice(0, 3).map((a) => `<span class="ach"><span class="ach__medal ach__medal--${a.tone}">${icon('trophy')}</span>${esc(a.name)}</span>`).join('')}
          ${nextLocked ? `<span class="ach ach--locked"><span class="ach__medal ach__medal--slate">${icon('lock')}</span>${esc(nextLocked.name)}</span>` : ''}
        </div>
      </section>

      <section class="card card--tint">
        <div class="card__title" style="margin-bottom:4px">This week</div>
        <p class="tiny muted" style="margin:0 0 6px">${week.reduce((s, d) => s + d.xp, 0)} XP earned this week</p>
        <div class="week-chart">
          ${week.map((d) => `<div class="week-chart__col">
            <div class="week-chart__bar ${d.active ? 'is-on' : ''} ${d.isToday ? 'is-today' : ''}" style="height:${Math.max(4, (d.xp / maxXp) * 74)}px"></div>
            <span class="week-chart__label">${d.label}</span>
          </div>`).join('')}
        </div>
      </section>
    </aside>
  </div>`;
}

export function bind(root) {
  root.querySelectorAll('[data-claim]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (claimMission(btn.dataset.claim)) rerender();
    });
  });
  root.querySelectorAll('[data-challenge]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const challenge = weeklyChallenge(store.state);
      if (claimChallenge(btn.dataset.challenge, challenge.xp)) rerender();
    });
  });
}
