import { esc, icon, progressBar, ring, rerender } from '../ui.js';
import { store, topicState, ensureTopic, mutate, grantXp, logActivity } from '../store.js';
import { topicById, subjectById } from '../curriculum.js';
import { diagramSvg } from '../diagrams.js';
import { markQuestion, wordCount } from '../engines/marking.js';
import { renderAnswer, readAnswer, bindAnswerInput, renderResult } from './question.js';
import { computeMastery } from '../engines/mastery.js';

const DIAGRAM_ASPECT = {
  'plant-cell': '600 / 330',
  leaf: '600 / 320',
  forces: '600 / 320',
  waterfall: '600 / 320',
  hydrograph: '600 / 300',
  'right-triangle': '600 / 340',
  parabola: '600 / 340',
};

function setTutorContext(topic, question) {
  document.dispatchEvent(new CustomEvent('revix:tutor-context', { detail: { topicId: topic.id, question } }));
}

function blocksHtml(topic, section) {
  return (section.blocks ?? []).map((block, index) => renderBlock(topic, section, block, index)).join('');
}

function renderBlock(topic, section, block, index) {
  switch (block.type) {
    case 'text':
      return `<div class="lesson-body">${block.html}</div>`;
    case 'terms':
      return `<dl class="block-terms">${block.items.map((t) => `<div class="block-term"><dt>${esc(t.term)}</dt><dd>${esc(t.meaning)}</dd></div>`).join('')}</dl>`;
    case 'formula':
      return `<div class="formula"><div class="formula__label">${esc(block.label ?? 'Formula')}</div><div class="formula__body">${block.body}</div>${block.note ? `<div class="formula__note">${esc(block.note)}</div>` : ''}</div>`;
    case 'list':
      return `<div class="lesson-body"><ul>${block.items.map((item) => `<li>${esc(item)}</li>`).join('')}</ul></div>`;
    case 'callout':
      return `<div class="callout callout--${block.tone ?? 'tip'}">
        <span class="callout__icon">${icon({ tip: 'lightbulb', misconception: 'alert', exam: 'exam', real: 'compass', memory: 'brain' }[block.tone] ?? 'lightbulb')}</span>
        <div><h4>${esc(block.title)}</h4>${block.html}</div>
      </div>`;
    case 'poem':
      return `<figure class="poem-card">
        <figcaption>${esc(block.title ?? 'Poem')}</figcaption>
        ${block.lines.map((line, i) => `<div class="poem-line"><span class="poem-line__num">${i + 1}</span><span>${esc(line)}</span></div>`).join('')}
      </figure>`;
    case 'steps':
      return stepsHtml(topic, block, `${section.id}-${index}`);
    case 'diagram':
      return diagramHtml(block);
    case 'check':
      return checkHtml(topic, block.question);
    case 'try':
      return tryHtml(topic, block, `${section.id}-${index}`);
    case 'sort':
      return sortHtml(block, `${section.id}-${index}`);
    default:
      return '';
  }
}

function stepsHtml(topic, block, key) {
  const practice = block.practice;
  return `<div class="steps" data-steps="${esc(key)}">
    <div class="steps__head">
      <h4>Worked example</h4>
      <p>${esc(block.problem)}</p>
    </div>
    <div class="steps__list" data-steps-body hidden>
      ${block.steps.map((s, i) => `<div class="step"><span class="step__num">${i + 1}</span><div><div class="step__do">${esc(s.do)}</div><div class="step__why">${esc(s.why)}</div></div></div>`).join('')}
    </div>
    <div class="steps__answer" data-steps-answer hidden>${icon('check')} ${esc(block.answer)}</div>
    <div class="steps__toggle">
      <button class="btn btn--sm btn--ghost" data-reveal-steps>Show the working</button>
    </div>
    ${practice ? `<div style="padding:0 18px 16px">
      <div class="inline-check" style="background:var(--surface-2)">
        <div class="inline-check__eyebrow">${icon('edit')} Your turn</div>
        <div class="inline-check__prompt">${esc(practice.prompt)}</div>
        <div data-try-response>
          ${practice.mode === 'algebra'
            ? '<input class="input" data-try-input spellcheck="false" placeholder="Type your expression" style="font-family:ui-monospace,Menlo,monospace">'
            : '<input class="input" data-try-input inputmode="decimal" placeholder="Type your answer">'}
        </div>
        <div class="row" style="margin-top:10px;gap:8px">
          <button class="btn btn--sm btn--primary" data-try-check>Check</button>
          <button class="btn btn--sm btn--ghost" data-try-solution>Show solution</button>
        </div>
        <div data-try-feedback></div>
      </div>
    </div>` : ''}
  </div>`;
}

function diagramHtml(block) {
  const hotspots = block.hotspots ?? [];
  const aspect = DIAGRAM_ASPECT[block.id] ?? '600 / 340';
  return `<figure class="diagram-card" data-diagram="${esc(block.id)}">
    <div style="position:relative;max-width:520px;margin:0 auto;aspect-ratio:${aspect}">
      ${diagramSvg(block.id)}
      ${hotspots.map((h, i) => `<button class="hotspot-btn" style="left:${h.x}%;top:${h.y}%" data-hotspot="${i}" aria-label="Part ${esc(h.label)}: choose its name">${esc(h.label)}</button>`).join('')}
    </div>
    <figcaption>${esc(block.caption ?? '')}</figcaption>
    ${hotspots.length ? `<div class="hotspot-task" data-hotspot-task></div>` : ''}
  </figure>`;
}

function checkHtml(topic, question) {
  return `<div class="inline-check" data-check-wrap="${esc(question.id)}">
    <div class="inline-check__eyebrow">${icon('lightbulb')} Check yourself</div>
    <div class="inline-check__prompt">${esc(question.prompt)}</div>
    ${renderAnswer(question)}
    <div class="row row--wrap" style="margin-top:12px;gap:8px">
      <button class="btn btn--sm btn--primary" data-check-submit>Check answer</button>
      <button class="btn btn--sm btn--ghost" data-ask-q="${esc(question.id)}">${icon('sparkles')} Ask the tutor</button>
    </div>
    <div data-check-feedback></div>
  </div>`;
}

function tryHtml(topic, block, key) {
  return `<div class="inline-check" data-try-standalone="${esc(key)}">
    <div class="inline-check__eyebrow">${icon('target')} Try it</div>
    <div class="inline-check__prompt">${esc(block.prompt)}</div>
    <input class="input" data-try-standard-input placeholder="Type your answer" style="max-width:260px">
    <div class="row" style="margin-top:10px;gap:8px">
      <button class="btn btn--sm btn--primary" data-try-standard-check>Check</button>
      <button class="btn btn--sm btn--ghost" data-try-standard-solution>Show solution</button>
    </div>
    <div data-try-standard-feedback></div>
  </div>`;
}

function sortHtml(block, key) {
  const order = block.items.map((item, i) => ({ item, i }));
  const shuffled = [...order].sort((a, b) => ((a.i * 7 + 3) % order.length) - ((b.i * 7 + 3) % order.length));
  return `<div class="inline-check" data-sort="${esc(key)}">
    <div class="inline-check__eyebrow">${icon('list')} Put in order</div>
    <div class="inline-check__prompt">${esc(block.prompt)}</div>
    <div class="row row--wrap" style="gap:7px;margin-bottom:10px" data-sort-pool>
      ${shuffled.map((entry) => `<button class="chip" data-sort-item="${entry.i}" style="cursor:grab">${esc(entry.item)}</button>`).join('')}
    </div>
    <div class="note" style="display:block;min-height:48px;margin-bottom:10px" data-sort-answer><span class="hint">Click items in the correct order. They will appear here.</span></div>
    <div class="row" style="gap:8px">
      <button class="btn btn--sm btn--primary" data-sort-check>Check order</button>
      <button class="btn btn--sm btn--ghost" data-sort-reset>Reset</button>
    </div>
    <div data-sort-feedback></div>
  </div>`;
}

function completionHtml(topic, mastery) {
  return `<div class="lesson-shell" style="grid-template-columns:1fr">
    <div class="quiz-card lesson-complete">
      <div class="lesson-complete__badge">${icon('check')}</div>
      <h2>Lesson complete</h2>
      <p>You have read every section of <strong>${esc(topic.title)}</strong>. That is real progress, but it is not mastery yet.</p>
      <div class="result-stats" style="justify-content:center">
        <div class="result-stat"><b>${topic.sections.length}</b><span>Sections read</span></div>
        <div class="result-stat"><b>${topic.flashcards.length}</b><span>Flashcards unlocked</span></div>
        <div class="result-stat"><b>${mastery.score}</b><span>Mastery score</span></div>
      </div>
      <div class="lesson-complete__next">
        <div class="card card--tint">
          <div class="card__title" style="margin-bottom:4px">Your next evidence</div>
          <p class="small muted">A Skills Check shows what you understood and what needs another look. It mixes recall, application and explanation questions.</p>
          <a class="btn btn--primary btn--block" href="#/check/${topic.id}">Take the Skills Check ${icon('arrowRight')}</a>
        </div>
      </div>
      <div class="row" style="justify-content:center;gap:8px;margin-top:16px;flex-wrap:wrap">
        <a class="btn btn--ghost" href="#/topic/${topic.id}">Back to topic</a>
        <a class="btn btn--ghost" href="#/revise/flashcards/${topic.id}">Review flashcards</a>
        <a class="btn btn--ghost" href="#/learn/${topic.id}/0">Revisit a section</a>
      </div>
    </div>
  </div>`;
}

export function render(params) {
  const topic = topicById(params.topicId, store.state);
  if (!topic) return `<div class="empty"><h3>Topic not found</h3></div>`;
  if (topic.outline) {
    return `<div class="quiz-card">${icon('info')} <p style="margin-top:8px">This imported topic is an outline and has no full lesson yet. <a href="#/topic/${topic.id}">Open the outline</a>.</p></div>`;
  }
  const sections = topic.sections;
  const ts = topicState(topic.id);
  const mastery = computeMastery(topic, ts, new Date());
  const requested = Number(params.index ?? 0);
  const index = Math.max(0, Math.min(sections.length, Number.isFinite(requested) ? requested : 0));

  if (index >= sections.length) return completionHtml(topic, mastery);

  const section = sections[index];
  const doneCount = sections.filter((s) => ts.lesson.sections?.[s.id]).length;
  const isDone = Boolean(ts.lesson.sections?.[section.id]);
  const marked = ts.lesson.marked?.includes(section.id);
  const subject = subjectById(topic.subject);

  return `<div class="lesson-shell">
    <aside class="lesson-rail">
      <div>
        <a class="link-arrow" href="#/topic/${topic.id}">${icon('arrowLeft')} Back to topic</a>
        <div style="margin-top:12px">${progressBar((doneCount / sections.length) * 100)}</div>
        <div class="progress__meta"><span>${doneCount} of ${sections.length} done</span><span>${Math.round((doneCount / sections.length) * 100)}%</span></div>
      </div>
      <nav class="lesson-rail__list" aria-label="Lesson sections">
        ${sections.map((s, i) => `<a class="lesson-rail__item ${ts.lesson.sections?.[s.id] ? 'is-done' : ''} ${i === index ? 'is-active' : ''}" href="#/learn/${topic.id}/${i}">
          <span class="lesson-rail__num">${ts.lesson.sections?.[s.id] ? icon('check') : i + 1}</span>
          <span>${esc(s.title)}</span>
        </a>`).join('')}
      </nav>
      <div class="card card--soft" style="padding:14px">
        <div class="tiny muted" style="margin-bottom:6px">${esc(subject.name)} · Year ${topic.year ?? 10}</div>
        <div style="font-weight:600;font-size:.86rem">${esc(topic.title)}</div>
        <button class="btn btn--sm btn--ghost btn--block" style="margin-top:10px" data-tutor-topic="${topic.id}">${icon('sparkles')} Ask the tutor</button>
        <a class="btn btn--sm btn--ghost btn--block" style="margin-top:6px" href="#/topic/${topic.id}">Save &amp; exit</a>
      </div>
    </aside>

    <div class="lesson-main">
      <div class="lesson-top">
        <a class="icon-btn" href="#/learn/${topic.id}/${Math.max(0, index - 1)}" aria-label="Previous section" ${index === 0 ? 'style="opacity:.4;pointer-events:none"' : ''}>${icon('arrowLeft')}</a>
        <div class="lesson-progress">${progressBar(((index + 1) / sections.length) * 100)}</div>
        <span class="tiny muted nowrap">Section ${index + 1} of ${sections.length}</span>
      </div>

      <div class="row row--between row--wrap" style="margin-bottom:6px">
        <span class="eyebrow" style="margin:0">${esc(section.title)}</span>
        <button class="btn btn--sm ${marked ? 'btn--soft' : 'btn--ghost'}" data-mark-review="${esc(section.id)}">${icon('star')} ${marked ? 'Marked for review' : 'Mark for review'}</button>
      </div>
      <h1 class="lesson-section-title">${esc(section.title)}</h1>
      <p class="lesson-section-sub">${section.minutes ? `${section.minutes} min read` : ''} · Learn at your own pace. You can pause at any point.</p>

      <div class="stack" style="gap:18px">
        ${blocksHtml(topic, section)}
      </div>

      <div class="lesson-nav">
        <div class="lesson-nav__left">
          <a class="btn btn--ghost" href="#/learn/${topic.id}/${Math.max(0, index - 1)}" ${index === 0 ? 'style="opacity:.4;pointer-events:none"' : ''}>${icon('arrowLeft')} Previous</a>
        </div>
        <div class="lesson-nav__left">
          ${isDone
            ? `<a class="btn btn--primary" href="#/learn/${topic.id}/${index + 1}">Next section ${icon('arrowRight')}</a>`
            : `<button class="btn btn--primary" data-complete-section="${esc(section.id)}">${index === sections.length - 1 ? 'Finish the lesson' : 'I have read this'} ${icon('arrowRight')}</button>`}
        </div>
      </div>
      <p class="tiny muted" style="margin-top:10px">Reading a section is not mastery. Your Skills Check, exam practice and later reviews build the evidence.</p>
    </div>
  </div>`;
}

export function bind(root, params) {
  const topic = topicById(params.topicId, store.state);
  if (!topic || topic.outline) return;
  const ts = ensureTopic(topic.id);

  root.querySelectorAll('[data-reveal-steps]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const card = btn.closest('[data-steps]');
      card.querySelector('[data-steps-body]').hidden = false;
      card.querySelector('[data-steps-answer]').hidden = false;
      btn.remove();
    });
  });

  // inline checks
  root.querySelectorAll('[data-check-wrap]').forEach((wrap) => {
    const qid = wrap.dataset.checkWrap;
    const question = topic.sections.flatMap((s) => s.blocks).find((b) => b.type === 'check' && b.question.id === qid)?.question;
    if (!question) return;
    bindAnswerInput(wrap, question);
    const button = wrap.querySelector('[data-check-submit]');
    const feedback = wrap.querySelector('[data-check-feedback]');
    button.addEventListener('click', () => {
      const response = readAnswer(wrap, question);
      const empty = Array.isArray(response) ? !response.length : !String(response).trim();
      if (empty) {
        feedback.innerHTML = `<div class="feedback feedback--info">${icon('info')}<p style="margin-top:4px">Write an answer first. Even a partial idea is useful.</p></div>`;
        return;
      }
      const result = markQuestion(question, response);
      feedback.innerHTML = renderResult(result, question);
      setTutorContext(topic, question);
      if (result.correct && !ts.checks?.[qid]) {
        mutate((state) => {
          state.topics[topic.id].checks ??= {};
          state.topics[topic.id].checks[qid] = true;
        });
        grantXp(8, { topic: topic.id, label: 'Check correct' });
      }
    });
    wrap.querySelector('[data-ask-q]')?.addEventListener('click', () => setTutorContext(topic, question));
  });

  // stepped practice
  root.querySelectorAll('[data-steps]').forEach((card) => {
    const input = card.querySelector('[data-try-input]');
    const check = card.querySelector('[data-try-check]');
    const solution = card.querySelector('[data-try-solution]');
    const feedback = card.querySelector('[data-try-feedback]');
    if (!input || !check) return;
    const block = topic.sections.flatMap((s) => s.blocks).find((b) => b.type === 'steps' && b.practice?.prompt === card.querySelector('.inline-check__prompt')?.textContent);
    const practice = block?.practice;
    if (!practice) return;
    check.addEventListener('click', () => {
      if (!input.value.trim()) {
        feedback.innerHTML = `<div class="feedback feedback--info">${icon('info')}<p style="margin-top:4px">Type a value to check it.</p></div>`;
        return;
      }
      if (practice.mode === 'algebra') {
        const question = { id: 'try', type: 'algebra', answer: practice.answer, marks: 1 };
        const result = markQuestion(question, input.value);
        feedback.innerHTML = renderResult(result, question, { showPoints: false });
        if (result.correct) { grantXp(6, { topic: topic.id }); check.disabled = true; }
      } else {
        const question = { id: 'try', type: 'numeric', answer: practice.answer, tolerance: practice.tolerance ?? 0.02, unit: practice.unit, marks: 1 };
        const result = markQuestion(question, input.value);
        feedback.innerHTML = renderResult(result, question, { showPoints: false });
        if (result.correct) { grantXp(6, { topic: topic.id }); check.disabled = true; }
      }
    });
    solution?.addEventListener('click', () => {
      feedback.innerHTML = `<div class="feedback feedback--info">${icon('lightbulb')}<p style="margin-top:4px"><strong>Solution:</strong> ${esc(practice.solution)}</p></div>`;
    });
  });

  // standalone try blocks
  root.querySelectorAll('[data-try-standalone]').forEach((card) => {
    const key = card.dataset.tryStandalone;
    const block = topic.sections.flatMap((s) => s.blocks).find((b) => b.type === 'try' && b.prompt === card.querySelector('.inline-check__prompt')?.textContent);
    if (!block) return;
    const input = card.querySelector('[data-try-standard-input]');
    const feedback = card.querySelector('[data-try-standard-feedback]');
    card.querySelector('[data-try-standard-check]').addEventListener('click', () => {
      const question = {
        id: `try-${key}`, type: 'numeric', answer: block.answer,
        tolerance: block.tolerance ?? 0.02, unit: block.unit, marks: 1,
      };
      const result = markQuestion(question, input.value);
      feedback.innerHTML = renderResult(result, question);
      if (result.correct) { grantXp(6, { topic: topic.id }); card.querySelector('[data-try-standard-check]').disabled = true; }
    });
    card.querySelector('[data-try-standard-solution]').addEventListener('click', () => {
      feedback.innerHTML = `<div class="feedback feedback--info">${icon('lightbulb')}<p style="margin-top:4px"><strong>Solution:</strong> ${esc(block.solution)}</p></div>`;
    });
  });

  // sort order
  root.querySelectorAll('[data-sort]').forEach((card) => {
    const pool = card.querySelector('[data-sort-pool]');
    const answer = card.querySelector('[data-sort-answer]');
    const feedback = card.querySelector('[data-sort-feedback]');
    const block = topic.sections.flatMap((s) => s.blocks).find((b) => b.type === 'sort' && b.prompt === card.querySelector('.inline-check__prompt')?.textContent);
    if (!block) return;
    const chosen = [];
    const renderChosen = () => {
      if (!chosen.length) {
        answer.innerHTML = '<span class="hint">Click items in the correct order. They will appear here.</span>';
        return;
      }
      answer.innerHTML = chosen.map((n, i) => `<div class="row" style="gap:8px;padding:4px 0"><span class="pill pill--brand">${i + 1}</span><span class="small">${esc(block.items[n])}</span></div>`).join('');
    };
    pool.querySelectorAll('[data-sort-item]').forEach((item) => {
      item.addEventListener('click', () => {
        const n = Number(item.dataset.sortItem);
        if (item.dataset.used) return;
        item.dataset.used = '1';
        item.style.opacity = '.35';
        chosen.push(n);
        renderChosen();
      });
    });
    card.querySelector('[data-sort-reset]').addEventListener('click', () => {
      chosen.length = 0;
      pool.querySelectorAll('[data-sort-item]').forEach((item) => {
        delete item.dataset.used;
        item.style.opacity = '';
      });
      feedback.innerHTML = '';
      renderChosen();
    });
    card.querySelector('[data-sort-check]').addEventListener('click', () => {
      if (chosen.length !== block.items.length) {
        feedback.innerHTML = `<div class="feedback feedback--info">${icon('info')}<p style="margin-top:4px">Use every item once.</p></div>`;
        return;
      }
      const correct = chosen.every((n, i) => n === i);
      feedback.innerHTML = `<div class="feedback feedback--${correct ? 'good' : 'bad'}"><h4>${icon(correct ? 'check' : 'alert')} ${correct ? 'Correct order' : 'Not quite the right order'}</h4><p>${correct ? esc(block.explain ?? '') : 'Look at the process again and think about what must happen first.'}</p></div>`;
      if (correct) { grantXp(8, { topic: topic.id }); card.querySelector('[data-sort-check]').disabled = true; }
    });
    renderChosen();
  });

  // diagrams with hotspots
  root.querySelectorAll('[data-diagram]').forEach((card) => {
    const block = topic.sections.flatMap((s) => s.blocks).find((b) => b.type === 'diagram' && b.id === card.dataset.diagram && b.hotspots?.length);
    if (!block?.hotspots?.length) return;
    const task = card.querySelector('[data-hotspot-task]');
    let current = 0;
    const solved = new Set();
    const show = () => {
      if (solved.size === block.hotspots.length) return;
      const h = block.hotspots[current];
      task.innerHTML = `<div class="hotspot-task">
        <div class="hotspot-task__q">What is part ${esc(h.label)}?</div>
        <div class="hotspot-task__opts">${h.options.map((o, i) => `<button class="chip" data-hotspot-option="${i}">${esc(o)}</button>`).join('')}</div>
        <div class="tiny muted">Select the correct name.</div>
      </div>`;
      task.querySelectorAll('[data-hotspot-option]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (Number(btn.dataset.hotspotOption) === h.answer) {
            solved.add(current);
            const hotspot = card.querySelector(`[data-hotspot="${current}"]`);
            hotspot?.classList.add('is-correct');
            if (solved.size === block.hotspots.length) {
              task.innerHTML = `<div class="feedback feedback--good">${icon('check')}<p style="margin-top:4px">All four structures named correctly. ${esc(block.caption ?? '')}</p></div>`;
              grantXp(10, { topic: topic.id });
            } else {
              const next = block.hotspots.findIndex((_, i) => !solved.has(i));
              current = next >= 0 ? next : current;
              show();
            }
          } else {
            btn.classList.add('is-wrong');
            const hotspot = card.querySelector(`[data-hotspot="${current}"]`);
            hotspot?.classList.add('is-wrong');
            task.querySelector('.tiny.muted').textContent = 'Not that structure. Look at where the label sits, then try again.';
          }
        });
      });
    };
    card.querySelectorAll('[data-hotspot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        current = Number(btn.dataset.hotspot);
        show();
      });
    });
    show();
  });

  // mark for review
  root.querySelectorAll('[data-mark-review]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.markReview;
      mutate((state) => {
        const topicEntry = state.topics[topic.id] ?? ensureTopic(topic.id);
        const list = topicEntry.lesson.marked ?? [];
        topicEntry.lesson.marked = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
      });
      rerender();
    });
  });

  // complete section
  root.querySelectorAll('[data-complete-section]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sectionId = btn.dataset.completeSection;
      const section = topic.sections.find((s) => s.id === sectionId);
      const index = topic.sections.indexOf(section);
      const already = Boolean(ensureTopic(topic.id).lesson.sections?.[sectionId]);
      if (!already) {
        mutate((state) => {
          const entry = state.topics[topic.id] ?? ensureTopic(topic.id);
          entry.lesson.startedAt ??= new Date().toISOString();
          entry.lesson.sections[sectionId] = new Date().toISOString();
          entry.lesson.lastIndex = index + 1;
          logActivity({ topic: topic.id, sections: 1, minutes: section?.minutes ?? 5, xp: 6 });
          const allDone = topic.sections.every((s) => entry.lesson.sections[s.id]);
          if (allDone && !entry.lesson.completedAt) {
            entry.lesson.completedAt = new Date().toISOString();
            logActivity({ topic: topic.id, xp: 45, minutes: 2 });
            setTimeout(() => {
              document.dispatchEvent(new CustomEvent('revix:lesson-complete', { detail: { topic } }));
            }, 20);
          }
        });
      }
      location.hash = `#/learn/${topic.id}/${index + 1}`;
    });
  });
}
