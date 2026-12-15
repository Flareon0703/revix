import {
  esc, icon, ring, masteryPill, progressBar, subjectIcon, emptyState, statusMeta,
} from '../ui.js';
import { store, topicState, masteryOf, mutate } from '../store.js';
import { topicById, subjectById } from '../curriculum.js';
import { isDue } from '../engines/srs.js';

function pathFor(topic, mastery) {
  const bestSections = mastery.evidence.doneSections;
  const totalSections = mastery.evidence.totalSections;
  const bestSkills = mastery.evidence.bestSkillsPct;
  const bestExam = mastery.evidence.bestExamPct;
  const lessonDone = mastery.evidence.lessonDone;
  return [
    {
      id: 'learn',
      title: lessonDone ? 'Lesson complete' : bestSections > 0 ? 'Continue the lesson' : 'Learn the topic',
      sub: `${bestSections} of ${totalSections} sections${lessonDone ? ' · finished' : ''}`,
      href: lessonDone ? `#/learn/${topic.id}/0` : `#/learn/${topic.id}/${bestSections}`,
      done: lessonDone,
      active: !lessonDone,
      cta: lessonDone ? 'Revisit' : bestSections ? 'Resume' : 'Start',
    },
    {
      id: 'skills',
      title: 'Skills Check',
      sub: bestSkills == null ? 'Not attempted' : `Best ${bestSkills}% · ${mastery.evidence.skillsAttempts} attempt${mastery.evidence.skillsAttempts === 1 ? '' : 's'}`,
      href: `#/check/${topic.id}`,
      done: bestSkills != null && bestSkills >= 80,
      active: lessonDone && (bestSkills == null || bestSkills < 80),
      cta: bestSkills == null ? 'Take check' : 'Retake',
    },
    {
      id: 'exam',
      title: 'GCSE exam practice',
      sub: bestExam == null ? 'Not attempted' : `Best ${bestExam}% · marked against the mark scheme`,
      href: `#/exam/${topic.id}`,
      done: bestExam != null && bestExam >= 70,
      active: lessonDone && (bestSkills ?? 0) >= 70 && (bestExam == null || bestExam < 70),
      cta: bestExam == null ? 'Practise' : 'Retry',
    },
    {
      id: 'review',
      title: 'Spaced review',
      sub: mastery.gates.find((g) => g.id === 'retention')?.detail ?? 'Scheduled after your Skills Check',
      href: `#/revise/quickfire/${topic.id}`,
      done: mastery.evidence.laterSuccess,
      active: lessonDone && (bestExam ?? 0) >= 60 && !mastery.evidence.laterSuccess,
      cta: 'Review',
    },
  ];
}

export function render(params) {
  const state = store.state;
  const topic = topicById(params.topicId, state);
  if (!topic) {
    return emptyState({ title: 'Topic not found', text: 'That topic is not in your curriculum.', action: '<a class="btn btn--primary" href="#/subjects">Browse subjects</a>' });
  }
  const subject = subjectById(topic.subject);
  const ts = topicState(topic.id);
  const mastery = masteryOf(topic);
  const meta = statusMeta(mastery.status);
  const steps = pathFor(topic, mastery);
  const dueCards = (topic.flashcards ?? []).filter((c) => {
    const card = state.cards?.[c.id];
    return card && isDue(card);
  }).length;
  const primary = {
    lesson: { href: `#/learn/${topic.id}/${mastery.evidence.doneSections}`, label: mastery.evidence.doneSections ? 'Resume lesson' : 'Start learning' },
    skills: { href: `#/check/${topic.id}`, label: 'Take the Skills Check' },
    exam: { href: `#/exam/${topic.id}`, label: 'Practise exam questions' },
    review: { href: `#/revise/quickfire/${topic.id}`, label: 'Prove recall with quick-fire' },
  }[mastery.nextStep.id] ?? { href: `#/learn/${topic.id}/0`, label: 'Open the lesson' };

  if (topic.outline) {
    return outlineView({ topic, subject, ts, mastery });
  }

  return `
  <div class="row tiny muted" style="margin-bottom:12px;flex-wrap:wrap">
    <a href="#/subjects">Subjects</a> ${icon('chevronRight')}
    <a href="#/subject/${topic.subject}">${esc(subject.name)}</a> ${icon('chevronRight')}
    <span>${esc(topic.title)}</span>
  </div>

  <header class="topic-head">
    <div class="topic-head__main">
      <div class="row" style="gap:10px">
        <span class="subj-icon ${subject.tone}">${esc(subject.code)}</span>
        <span class="eyebrow" style="margin:0">${esc(subject.name)} · Year ${topic.year ?? 10}</span>
      </div>
      <h1>${esc(topic.title)}</h1>
      <p class="muted" style="margin:6px 0 0">${esc(topic.subtitle ?? '')}</p>
      <div class="topic-head__meta">
        ${masteryPill(mastery.status)}
        <span class="pill">${icon('clock')} ${topic.minutes ?? 25} min lesson</span>
        <span class="pill">${icon('target')} ${topic.sections.length} sections</span>
        <span class="pill">${icon('exam')} ${topic.exam.length} exam questions</span>
        ${topic.tier ? `<span class="pill">${esc(topic.tier)}</span>` : ''}
      </div>
    </div>
    <div class="row row--wrap">
      <button class="btn btn--ghost" data-tutor-topic="${topic.id}">${icon('sparkles')} Ask the tutor</button>
      <a class="btn btn--primary" href="${primary.href}">${esc(primary.label)} ${icon('arrowRight')}</a>
    </div>
  </header>

  <div class="grid" style="grid-template-columns:1.55fr .95fr;margin-top:20px" id="topic-grid">
    <div class="stack">
      <section class="card">
        <div class="card__head">
          <div><div class="card__title">Your learning path</div><div class="card__sub">Evidence first. Mastery is earned at the end.</div></div>
          ${masteryPill(mastery.status)}
        </div>
        <div class="path">
          ${steps.map((step, i) => `<a class="path__step ${step.done ? 'is-done' : ''} ${step.active ? 'is-active' : ''}" href="${step.href}">
            <span class="path__dot">${step.done ? icon('check') : i + 1}</span>
            <span>
              <span class="path__title">${esc(step.title)}</span>
              <span class="path__sub">${esc(step.sub)}</span>
            </span>
            <span class="row" style="gap:5px;font-size:.76rem;font-weight:600;color:var(--brand-600)">${esc(step.cta)} ${icon('chevronRight')}</span>
          </a>`).join('')}
        </div>
        ${mastery.needsRefresh ? `<div class="note" style="margin-top:12px">${icon('refresh')}<div>This topic is mastered, but it has not been reviewed for a while. A short review will keep it strong.</div></div>` : ''}
      </section>

      <section class="card">
        <div class="card__head"><div><div class="card__title">What you will learn</div><div class="card__sub">Learning objectives for this topic</div></div></div>
        <ul class="objectives">
          ${topic.objectives.map((o) => `<li>${icon('check')}<span>${esc(o.text)}</span></li>`).join('')}
        </ul>
        ${topic.prerequisites?.length ? `<p class="tiny muted" style="margin:14px 0 0">Builds on: ${topic.prerequisites.map((id) => {
          const p = topicById(id, state);
          return p ? `<a href="#/topic/${p.id}">${esc(p.title)}</a>` : '';
        }).join(', ')}</p>` : ''}
      </section>

      <section class="card">
        <div class="card__head"><div><div class="card__title">Knowledge sheet</div><div class="card__sub">The exact ideas the questions test</div></div>${icon('book', 'muted')}</div>
        <div class="knowledge-grid">
          <div>
            <h4 style="font-size:.8rem;margin-bottom:8px">Key terms</h4>
            <dl class="term-list">
              ${topic.keyTerms.map((t) => `<div><dt>${esc(t.term)}</dt><dd>${esc(t.meaning)}</dd></div>`).join('')}
            </dl>
          </div>
          <div>
            <h4 style="font-size:.8rem;margin-bottom:8px">Key facts</h4>
            <ul class="fact-list">${topic.keyFacts.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
          </div>
        </div>
        <hr class="divider">
        <h4 style="font-size:.8rem;margin-bottom:8px">Common mistakes</h4>
        <ul class="fact-list">${topic.misconceptions.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>
        ${topic.summary?.length ? `<hr class="divider"><h4 style="font-size:.8rem;margin-bottom:8px">Summary</h4><ul class="fact-list">${topic.summary.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}
      </section>

      <section class="card">
        <div class="card__head">
          <div><div class="card__title">Flashcards</div><div class="card__sub">${topic.flashcards.length} cards · ${dueCards} due now</div></div>
          <a class="link-arrow" href="#/revise/flashcards/${topic.id}">Review ${icon('arrowRight')}</a>
        </div>
        <p class="small muted" style="margin:0">Cards return at widening intervals. Rate a card “again” and it comes back sooner. Mastery needs a successful later recall.</p>
      </section>

      <section class="card">
        <div class="card__head"><div><div class="card__title">Your notes</div><div class="card__sub">Private to this profile on this device</div></div></div>
        <textarea class="textarea" data-notes placeholder="Write a summary in your own words, or note what you want to ask your teacher.">${esc(ts.notes ?? '')}</textarea>
        <div class="row row--between" style="margin-top:8px">
          <span class="hint">Notes are not marked and do not count as mastery evidence.</span>
          <button class="btn btn--sm btn--ghost" data-save-notes>Save notes</button>
        </div>
      </section>
    </div>

    <aside class="stack">
      <section class="card mastery-panel">
        <div class="mastery-panel__top">
          ${ring(mastery.score, { size: 110, stroke: 9, label: `${mastery.score}`, sub: 'Mastery' })}
          <div>
            ${masteryPill(mastery.status)}
            <div class="mastery-panel__score" style="margin-top:6px">${mastery.score}<span style="font-size:1rem;color:var(--ink-3)">/100</span></div>
            <p class="tiny muted" style="margin:2px 0 0">${esc(meta.studentLine)}</p>
          </div>
        </div>
        <div class="evidence">
          ${Object.values(mastery.parts).map((p) => `<div class="evidence__row">
            <span class="evidence__label">${esc(p.label)}</span>
            <span class="evidence__val">${p.pct}%</span>
            <div class="evidence__bar"><span style="width:${p.pct}%;background:${p.label === 'Retention' ? 'var(--teal)' : 'var(--brand)'}"></span></div>
          </div>`).join('')}
        </div>
        <hr class="divider" style="margin:14px 0">
        <h4 style="font-size:.82rem;margin-bottom:8px">To reach mastered</h4>
        <div class="stack" style="gap:7px">
          ${mastery.gates.map((g) => `<div class="row" style="gap:8px;align-items:flex-start">
            <span style="width:19px;height:19px;border-radius:6px;display:grid;place-items:center;flex:none;margin-top:2px;background:${g.met ? 'var(--teal)' : 'var(--surface-3)'};color:${g.met ? '#fff' : 'var(--ink-3)'}">${icon(g.met ? 'check' : 'close')}</span>
            <span style="font-size:.78rem;color:${g.met ? 'var(--ink-3)' : 'var(--ink-2)'};text-decoration:${g.met ? 'line-through' : 'none'}">${esc(g.label)}<span class="tiny muted" style="display:block;text-decoration:none">${esc(g.detail)}</span></span>
          </div>`).join('')}
        </div>
      </section>

      <section class="card card--tint">
        <div class="card__title" style="margin-bottom:4px">${esc(mastery.nextStep.label)}</div>
        <p class="small muted" style="margin:0 0 12px">${esc(nextStepCopy(mastery))}</p>
        <a class="btn btn--primary btn--block" href="${primary.href}">${esc(primary.label)} ${icon('arrowRight')}</a>
      </section>

      <section class="card card--soft">
        <div class="card__title" style="margin-bottom:6px">About this lesson</div>
        <p class="tiny muted" style="margin:0">Written by REVIX against GCSE subject content. It is not your school’s scheme of work and it is not an official exam board paper. Questions are original exam-style practice.</p>
      </section>
    </aside>
  </div>`;
}

function nextStepCopy(mastery) {
  return {
    lesson: 'Read the lesson in small sections. You can pause and resume at any point.',
    skills: 'Answer a mixed Skills Check. REVIX will explain which ideas you understand and which need work.',
    exam: 'Apply what you know to GCSE-style questions, marked against the mark scheme.',
    review: 'Return to the material after a gap. This is the evidence that the knowledge stayed.',
  }[mastery.nextStep.id] ?? '';
}

function outlineView({ topic, subject, ts, mastery }) {
  const isMap = topic.source === 'revix-map';
  return `
  <div class="row tiny muted" style="margin-bottom:12px"><a href="#/subjects">Subjects</a> ${icon('chevronRight')} <a href="#/subject/${topic.subject}">${esc(subject.name)}</a></div>
  <header class="topic-head">
    <div class="topic-head__main">
      <span class="eyebrow">${esc(subject.name)} · ${isMap ? 'REVIX topic map' : 'imported topic'}</span>
      <h1>${esc(topic.title)}</h1>
      <p class="muted" style="margin-top:6px">${isMap
        ? 'This topic is in the REVIX GCSE topic map. It gives you objectives to guide revision. Full lesson content has not been written for this topic yet.'
        : 'This topic is in your curriculum map. Its lesson content has not been imported.'}</p>
      <div class="topic-head__meta"><span class="pill ${isMap ? 'pill--brand' : 'pill--amber'}">${icon('info')} ${isMap ? 'Topic map' : 'Outline only'}</span>${topic.objectives.length ? `<span class="pill">${topic.objectives.length} objectives</span>` : ''}</div>
    </div>
  </header>
  <div class="grid grid--2" style="margin-top:20px">
    <section class="card">
      <div class="card__head"><div><div class="card__title">${isMap ? 'What to revise' : 'Objectives from your import'}</div><div class="card__sub">${isMap ? 'Use these objectives as a checklist' : 'Use these to guide your own study'}</div></div></div>
      ${topic.objectives.length
        ? `<ul class="objectives">${topic.objectives.map((o) => `<li>${icon('check')}<span>${esc(o.text)}</span></li>`).join('')}</ul>`
        : `<p class="small muted">No objectives were included for this topic.</p>`}
      <div class="note" style="margin-top:14px">${icon('info')}<div>${isMap
        ? 'This is a topic map entry, not a full lesson. REVIX does not invent lesson content for it. Use the objectives as a checklist and revise from your school resources.'
        : 'REVIX does not invent lesson content for imported topics. Add the topic’s lesson material, or use this as a checklist while you revise from your school resources.'}</div></div>
    </section>
    <section class="card">
      <div class="card__head"><div><div class="card__title">Your notes</div><div class="card__sub">Write what you learn from your school resources</div></div></div>
      <textarea class="textarea" data-notes style="min-height:220px" placeholder="What does this topic mean? What do you need to remember?">${esc(ts.notes ?? '')}</textarea>
      <button class="btn btn--primary" style="margin-top:10px" data-save-notes>Save notes</button>
    </section>
  </div>`;
}

export function bind(root, params) {
  const topic = topicById(params.topicId, store.state);
  if (!topic) return;
  const save = root.querySelector('[data-save-notes]');
  save?.addEventListener('click', () => {
    const value = root.querySelector('[data-notes]')?.value ?? '';
    mutate((state) => {
      state.topics[topic.id] ??= topicState(topic.id);
      state.topics[topic.id].notes = value.slice(0, 8000);
    });
    save.textContent = 'Saved';
    setTimeout(() => { save.textContent = 'Save notes'; }, 1600);
  });
}
