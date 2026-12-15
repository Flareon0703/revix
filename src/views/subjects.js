import {
  esc, icon, ring, masteryPill, subjectIcon, pageHead, emptyState, rerender, plural,
} from '../ui.js';
import { store, activeProfile, masteryOf } from '../store.js';
import { SUBJECTS, SCHOOL_SOURCE, allTopics, lessonTopics, subjectById, topicsForSubject, yearsLabel } from '../curriculum.js';
import { examBoardName } from '../../data/exam-boards.js';
import { computeMastery } from '../engines/mastery.js';
import { recommendNext } from '../engines/recommend.js';
import { isDue, dueLabel } from '../engines/srs.js';

let yearFilter = 'all';

export function renderSubjects() {
  const state = store.state;
  const topics = allTopics(state);
  const lessons = lessonTopics(state);
  const mine = activeProfile()?.subjects ?? [];
  const filtered = SUBJECTS.filter((s) => {
    if (yearFilter === 'all') return true;
    if (yearFilter === 'mine') return mine.includes(s.id);
    if (yearFilter === 'lessons') return lessons.some((t) => t.subject === s.id);
    return s.years.includes(Number(yearFilter));
  }).sort((a, b) => Number(mine.includes(b.id)) - Number(mine.includes(a.id)));

  return `
  ${pageHead('Key Stage 4', 'Your subjects', 'Subjects come from your school’s Year 10 and Year 11 curriculum document. Every subject has a REVIX topic map. Subjects with full lessons are marked “REVIX library”.', '')}

  <div class="school-banner" style="margin-bottom:18px">
    <span class="school-banner__icon">${icon('shield')}</span>
    <div style="flex:1;min-width:220px">
      <strong style="display:block;font-size:.9rem">${esc(SCHOOL_SOURCE.name)}</strong>
      <span class="tiny muted">${SUBJECTS.length} subjects · Year 10 and Year 11 · school topic sequence not included; REVIX topic map shown separately</span>
    </div>
    <div class="row row--wrap">
      <span class="source-badge">${icon('check')} School document</span>
      <a class="btn btn--sm btn--ghost" href="#/curriculum">Manage curriculum</a>
    </div>
  </div>

  <div class="row row--between row--wrap" style="margin-bottom:14px">
    <div class="year-tabs" role="tablist" aria-label="Filter subjects">
      <button class="${yearFilter === 'all' ? 'is-active' : ''}" data-year="all">All subjects</button>
      ${mine.length ? `<button class="${yearFilter === 'mine' ? 'is-active' : ''}" data-year="mine">My subjects</button>` : ''}
      <button class="${yearFilter === '10' ? 'is-active' : ''}" data-year="10">Year 10</button>
      <button class="${yearFilter === '11' ? 'is-active' : ''}" data-year="11">Year 11</button>
      <button class="${yearFilter === 'lessons' ? 'is-active' : ''}" data-year="lessons">With lessons</button>
    </div>
    <span class="tiny muted">${plural(filtered.filter((s) => lessons.some((t) => t.subject === s.id)).length, 'subject')} with full lessons</span>
  </div>

  <div class="subj-grid">
    ${filtered.map((subject) => {
      const items = topics.filter((t) => t.subject === subject.id);
      if (!items.length) {
        return `<a class="subject-card subject-card--soon ${subject.tone}" href="#/subject/${subject.id}">
          <div class="subject-card__top">
            ${subjectIcon(subject)}
            <div>
              <div class="subject-card__name">${esc(subject.name)}</div>
              <div class="subject-card__meta">${esc(yearsLabel(subject))}</div>
            </div>
          </div>
          <p class="tiny muted" style="margin:0">${esc(subject.blurb)}</p>
          <div class="subject-card__foot"><span>Curriculum map only</span><span>${icon('arrowRight')}</span></div>
        </a>`;
      }
      const lessonItems = items.filter((t) => !t.outline);
      if (!lessonItems.length) {
        return `<a class="subject-card ${subject.tone}" href="#/subject/${subject.id}">
          <div class="subject-card__top">
            ${subjectIcon(subject)}
            <div>
              <div class="subject-card__name">${esc(subject.name)} <span class="pill pill--amber" style="font-size:.6rem;vertical-align:middle">REVIX map</span></div>
              <div class="subject-card__meta">${plural(items.length, 'topic')} · topic map</div>
            </div>
          </div>
          <p class="tiny muted" style="margin:0">${esc(subject.blurb)}</p>
          <div class="subject-card__foot"><span>Topic map only</span><span class="row" style="gap:4px">Open ${icon('chevronRight')}</span></div>
        </a>`;
      }
      const mastery = lessonItems.map((t) => masteryOf(t));
      const avg = Math.round(mastery.reduce((s, m) => s + m.score, 0) / mastery.length);
      const mastered = mastery.filter((m) => m.status === 'mastered').length;
      return `<a class="subject-card ${subject.tone}" href="#/subject/${subject.id}">
        <div class="subject-card__top">
          ${subjectIcon(subject)}
          <div>
            <div class="subject-card__name">${esc(subject.name)} <span class="pill pill--brand" style="font-size:.6rem;vertical-align:middle">REVIX library</span></div>
            <div class="subject-card__meta">${plural(items.length, 'topic')} · ${lessonItems.length} full ${lessonItems.length === 1 ? 'lesson' : 'lessons'} · ${mastered} mastered</div>
          </div>
        </div>
        <div class="subject-card__bar"><span style="width:${avg}%"></span></div>
        <div class="subject-card__foot"><span>${avg}% average mastery</span><span class="row" style="gap:4px">Open ${icon('chevronRight')}</span></div>
      </a>`;
    }).join('')}
  </div>

  <div class="note" style="margin-top:20px">
    ${icon('info')}
    <div>
      <strong>About the curriculum.</strong> Your upload lists the school’s subjects for Years 10 and 11. It does not include the school’s topic sequence or exam boards. REVIX adds a separate GCSE topic map for every subject, plus full lessons for the core library. These are clearly labelled and are not your school’s scheme of work. <a href="#/curriculum">Import your topic lists</a> to add them to the map.
    </div>
  </div>`;
}

export function bindSubjects(root) {
  root.querySelectorAll('[data-year]').forEach((btn) => {
    btn.addEventListener('click', () => {
      yearFilter = btn.dataset.year;
      rerender();
    });
  });
}

export function renderSubject(params) {
  const subject = subjectById(params.subjectId);
  const state = store.state;
  const profile = activeProfile();
  const topics = topicsForSubject(subject.id, state);
  const lessonItems = topics.filter((t) => !t.outline);
  const mastery = new Map(topics.map((t) => [t.id, computeMastery(t, state.topics[t.id] ?? {}, new Date())]));
  const lessonMastery = lessonItems.map((t) => mastery.get(t.id));
  const avg = lessonMastery.length
    ? Math.round(lessonMastery.reduce((s, m) => s + m.score, 0) / lessonMastery.length)
    : 0;
  const mastered = lessonMastery.filter((m) => m.status === 'mastered').length;
  const started = lessonMastery.filter((m) => m.status !== 'not-started').length;
  const recs = recommendNext(state, allTopics(state), { limit: 6 })
    .filter((r) => !r.subject || r.subject === subject.id)
    .slice(0, 3);

  const dueCards = [];
  for (const topic of lessonItems) {
    for (const card of topic.flashcards ?? []) {
      const c = state.cards?.[card.id];
      if (c && isDue(c)) dueCards.push({ topic, due: c.due });
    }
  }

  const year10 = topics.filter((t) => t.year === 10);
  const year11 = topics.filter((t) => t.year === 11);
  const other = topics.filter((t) => t.year !== 10 && t.year !== 11);
  const schoolSubject = SUBJECTS.some((s) => s.id === subject.id);
  const hasLessons = lessonItems.length > 0;
  const mapCount = topics.filter((t) => t.source === 'revix-map').length;
  const boardName = profile?.examBoards?.[subject.id] ? examBoardName(profile.examBoards[subject.id]) : null;

  const topicRow = (topic, index) => {
    const m = mastery.get(topic.id);
    const isMap = topic.source === 'revix-map';
    const label = topic.outline ? 'Open outline' : m.status === 'not-started' ? 'Start' : m.nextStep.id === 'lesson' ? 'Continue' : m.nextStep.label;
    return `<a class="topic-row" href="#/topic/${topic.id}">
      <span class="topic-row__index">${String(index + 1).padStart(2, '0')}</span>
      <span>
        <span class="topic-row__title">${esc(topic.title)} ${topic.outline ? `<span class="pill ${isMap ? 'pill--brand' : 'pill--amber'}">${isMap ? 'Topic map' : 'Outline'}</span>` : ''}</span>
        <span class="topic-row__sub">${esc(topic.subtitle ?? '')} · ${topic.outline ? `${topic.objectives.length} objectives` : `${topic.minutes ?? 20} min`}</span>
      </span>
      <span class="topic-row__right">
        ${topic.outline ? '' : masteryPill(m.status)}
        <span class="row" style="gap:4px;font-size:.78rem;font-weight:600;color:var(--brand-600)">${esc(label)} ${icon('chevronRight')}</span>
      </span>
    </a>`;
  };

  const yearBlocks = [
    { year: 10, items: year10 },
    { year: 11, items: year11 },
  ].filter((block) => block.items.length);
  if (profile?.year === 11) yearBlocks.reverse();
  let topicNumber = 0;
  const yearSectionsHtml = yearBlocks.map((block) => {
    const html = `<section class="card">
      <div class="card__head"><div><div class="card__title">Year ${block.year} topics</div><div class="card__sub">${plural(block.items.length, 'topic')} in this subject${profile?.year === block.year ? ' · your year' : ''}</div></div><span class="pill pill--brand">Year ${block.year}</span></div>
      <div class="topic-list">${block.items.map((t, i) => topicRow(t, topicNumber + i)).join('')}</div>
    </section>`;
    topicNumber += block.items.length;
    return html;
  }).join('');

  return `
  <div class="row tiny muted" style="margin-bottom:12px"><a href="#/subjects">Subjects</a> ${icon('chevronRight')} <span>${esc(subject.name)}</span></div>

  <section class="subj-hero ${subject.tone}">
    <div class="subj-hero__inner">
      <div>
        <div class="row row--wrap" style="gap:8px;margin-bottom:8px">
          <span class="pill pill--ghost">${esc(yearsLabel(subject))}</span>
          <span class="pill pill--ghost">${hasLessons ? 'REVIX library' : mapCount ? 'REVIX topic map' : 'Imported outline'}</span>
          ${boardName ? `<span class="pill pill--ghost">${esc(boardName)}</span>` : `<a class="pill pill--ghost" href="#/settings">Set exam board</a>`}
        </div>
        <div class="row" style="gap:12px">
          ${subjectIcon(subject, { large: true })}
          <div>
            <h1>${esc(subject.name)}</h1>
          </div>
        </div>
        <p>${esc(subject.blurb)}</p>
        <div class="subj-hero__stats">
          <div class="subj-hero__stat"><b>${topics.length}</b><span>Topics</span></div>
          <div class="subj-hero__stat"><b>${lessonItems.length}</b><span>Full lessons</span></div>
          <div class="subj-hero__stat"><b>${mastered}</b><span>Mastered</span></div>
          <div class="subj-hero__stat"><b>${started}</b><span>Started</span></div>
        </div>
      </div>
      <div style="text-align:center">
        ${ring(avg, { size: 132, stroke: 10, label: `${avg}%`, sub: 'Subject mastery', dark: true })}
      </div>
    </div>
  </section>

  ${!topics.length ? `<div class="card" style="margin-top:20px">
    ${emptyState({
      iconName: 'book',
      title: 'No lessons for this subject yet',
      text: 'This subject is confirmed in your school’s curriculum, but your upload did not include its topic list. Import the topics, or add them by hand, so REVIX can build the learning path.',
      action: '<a class="btn btn--primary" href="#/curriculum">Add topics to this subject</a>',
    })}
  </div>` : `
  <div class="grid" style="grid-template-columns:1.6fr .9fr;margin-top:20px" id="subject-grid">
    <div class="stack">
      ${yearSectionsHtml}
      ${other.length ? `<section class="card"><div class="card__head"><div class="card__title">More topics</div></div><div class="topic-list">${other.map(topicRow).join('')}</div></section>` : ''}

      <div class="note">${icon('info')}<div><strong>How mastery works here.</strong> Finishing a lesson is not mastery. Each topic needs a strong Skills Check, exam practice and a later review before it is marked mastered. Topic map entries do not count towards mastery until a full lesson is added.</div></div>
    </div>

    <aside class="stack">
      ${recs.length ? `<section class="card">
        <div class="card__head"><div><div class="card__title">Recommended in ${esc(subject.name)}</div><div class="card__sub">Based on your evidence</div></div></div>
        <div class="stack" style="gap:10px">
          ${recs.map((r) => `<a href="${r.href}" class="card card--soft card--interactive" style="padding:13px;text-decoration:none;color:inherit">
            <strong style="display:block;font-size:.84rem">${esc(r.title)}</strong>
            <span class="tiny muted" style="display:block;margin-top:3px">${esc(r.why)}</span>
          </a>`).join('')}
        </div>
      </section>` : ''}

      <section class="card">
        <div class="card__head"><div><div class="card__title">Reviews due</div><div class="card__sub">${dueCards.length ? 'Retention evidence waiting' : 'No cards due'}</div></div>${icon('layers', 'muted')}</div>
        ${dueCards.length
          ? dueCards.slice(0, 5).map((d) => `<a class="due-row" href="#/revise/flashcards/${d.topic.id}" style="text-decoration:none;color:inherit">
              <span class="due-row__day">${icon('clock')}</span>
              <span style="flex:1;min-width:0"><strong style="font-size:.8rem;display:block">${esc(d.topic.title)}</strong><span class="tiny muted">${esc(dueLabel(d.due))}</span></span>
              ${icon('chevronRight', 'muted')}
            </a>`).join('')
          : `<p class="tiny muted" style="margin:0">Flashcards appear here after you finish a lesson and review your cards.</p>`}
      </section>

      <section class="card card--soft">
        <div class="card__title" style="margin-bottom:6px">Exam board</div>
        <div class="row row--between row--wrap" style="gap:8px">
          <strong style="font-size:.9rem">${boardName ? esc(boardName) : 'Not set'}</strong>
          <a class="btn btn--sm btn--ghost" href="#/settings">${boardName ? 'Change' : 'Set board'}</a>
        </div>
        <p class="tiny muted" style="margin:8px 0 0">This is the board you study. REVIX topic maps are broad GCSE areas; content, set texts and case studies vary by board and school. Check the board specification for the exact topic list.</p>
      </section>

      <section class="card card--soft">
        <div class="card__title" style="margin-bottom:6px">Source</div>
        <div class="row row--wrap" style="gap:8px;margin-bottom:10px">
          ${schoolSubject
            ? `<span class="source-badge">${icon('check')} School subject list</span>${hasLessons ? `<span class="source-badge source-badge--soft">${icon('book')} REVIX core lessons</span>` : ''}${mapCount ? `<span class="source-badge source-badge--soft">${icon('map')} REVIX topic map</span>` : ''}`
            : `<span class="source-badge">${icon('upload')} Imported outline</span>`}
        </div>
        <p class="tiny muted" style="margin:0">${schoolSubject
          ? `Your document confirms this subject.${hasLessons ? ' Full lessons are REVIX library content aligned to GCSE subject content.' : ''}${mapCount ? ' The topic map is broad GCSE content, not your school’s scheme of work.' : ' Your upload did not include its topics, so this page shows the school subject only.'}`
          : 'This subject is not in your school’s uploaded subject list. It comes from a curriculum import, so REVIX does not label it as school content.'}</p>
      </section>
    </aside>
  </div>`}`;
}
