import { esc, icon, progressBar } from '../ui.js';
import { markQuestion, maxMarks, wordCount } from '../engines/marking.js';

export function renderAnswer(q, { compact = false } = {}) {
  if (q.type === 'mcq' || q.type === 'multi') {
    return `<div class="options" data-mcq="${q.type === 'multi' ? 'multi' : 'single'}" role="group" aria-label="Answer options">
      ${(q.options ?? []).map((option, i) => `
        <button type="button" class="option" data-option="${i}" aria-pressed="false">
          <span class="option__key">${String.fromCharCode(65 + i)}</span>
          <span>${esc(option)}</span>
        </button>`).join('')}
    </div>`;
  }
  if (q.type === 'gap') {
    return `<div class="gap-input">
      <label class="sr-only" for="ans-${esc(q.id)}">Your answer</label>
      <input id="ans-${esc(q.id)}" class="input" data-answer type="text" autocomplete="off" spellcheck="false" placeholder="Type the missing word">
    </div>`;
  }
  if (q.type === 'numeric') {
    return `<div class="answer-suffix">
      <label class="sr-only" for="ans-${esc(q.id)}">Your answer</label>
      <input id="ans-${esc(q.id)}" class="input" data-answer type="text" inputmode="decimal" autocomplete="off" placeholder="${compact ? 'Value' : 'Type your value'}">
      ${q.unit ? `<span class="muted small">${esc(q.unit)}</span>` : ''}
    </div>`;
  }
  if (q.type === 'algebra') {
    return `<div class="answer-suffix">
      <label class="sr-only" for="ans-${esc(q.id)}">Your expression</label>
      <input id="ans-${esc(q.id)}" class="input" data-answer type="text" autocomplete="off" spellcheck="false" placeholder="Type your expression" style="font-family:ui-monospace,Menlo,monospace;width:min(320px,100%)">
    </div>`;
  }
  return `<div>
    <label class="sr-only" for="ans-${esc(q.id)}">Your answer</label>
    <textarea id="ans-${esc(q.id)}" class="textarea textarea--answer" data-answer spellcheck="true" placeholder="Write your answer in your own words. Use the command word to shape it."></textarea>
    <div class="row row--between" style="margin-top:6px">
      <span class="hint">Your words, not a model answer.</span>
      <span class="hint" data-wordcount>0 words</span>
    </div>
  </div>`;
}

export function readAnswer(scope, q) {
  if (q.type === 'mcq' || q.type === 'multi') {
    const selected = [...scope.querySelectorAll('.option.is-selected')].map((el) => Number(el.dataset.option));
    return q.type === 'multi' ? selected : (selected[0] ?? '');
  }
  const field = scope.querySelector('[data-answer]');
  return field ? field.value : '';
}

export function clearAnswer(scope) {
  scope.querySelectorAll('.option.is-selected').forEach((el) => {
    el.classList.remove('is-selected');
    el.setAttribute('aria-pressed', 'false');
  });
  scope.querySelectorAll('[data-answer]').forEach((el) => { el.value = ''; });
  const count = scope.querySelector('[data-wordcount]');
  if (count) count.textContent = '0 words';
}

export function bindAnswerInput(scope, q) {
  scope.querySelectorAll('.option').forEach((btn) => {
    btn.addEventListener('click', () => {
      const group = btn.closest('[data-mcq]');
      if (group?.dataset.mcq === 'single') {
        group.querySelectorAll('.option').forEach((other) => {
          other.classList.remove('is-selected');
          other.setAttribute('aria-pressed', 'false');
        });
      }
      btn.classList.toggle('is-selected');
      btn.setAttribute('aria-pressed', btn.classList.contains('is-selected') ? 'true' : 'false');
    });
  });
  const field = scope.querySelector('[data-answer]');
  const count = scope.querySelector('[data-wordcount]');
  if (field && count && (q.type === 'short' || q.type === 'extended')) {
    const update = () => { count.textContent = `${wordCount(field.value)} words`; };
    field.addEventListener('input', update);
    update();
  }
}

export function labelForType(type) {
  return {
    mcq: 'Multiple choice',
    multi: 'Multiple select',
    gap: 'Fill the gap',
    numeric: 'Calculation',
    algebra: 'Expression',
    short: 'Written answer',
    extended: 'Extended writing',
  }[type] ?? 'Question';
}

export function renderResult(result, q, { showModel = true, showPoints = true } = {}) {
  const pct = result.max ? result.awarded / result.max : 0;
  const tone = pct >= 1 ? 'good' : pct > 0 ? 'partial' : result.needsReview ? 'info' : 'bad';
  const verdict = pct >= 1 ? 'Full marks' : pct > 0 ? `${result.awarded} of ${result.max} marks` : 'No marks this time';
  const missed = result.points.filter((p) => !p.hit && p.text);
  return `<div class="feedback feedback--${tone}">
    <h4>${icon(pct >= 1 ? 'check' : pct > 0 ? 'target' : result.needsReview ? 'info' : 'alert')} ${esc(verdict)}</h4>
    <p>${esc(result.needsReview
      ? 'This answer is hard to mark automatically. It has been flagged for review, not guessed at.'
      : result.feedback?.text ?? '')}</p>
    ${showPoints && result.points.length ? `<div class="markpoints">
      ${result.points.map((p) => `<div class="markpoint ${p.hit ? 'is-hit' : 'is-missed'}">
        <span class="markpoint__icon">${icon(p.hit ? 'check' : 'close')}</span>
        <span>${esc(p.text)}</span>
        <span class="markpoint__marks">${p.hit ? `+${p.marks}` : `0/${p.marks}`}</span>
      </div>`).join('')}
    </div>` : ''}
    ${missed.length && showPoints ? `<p><strong>To improve:</strong> ${esc(missed.slice(0, 2).join('; '))}.</p>` : ''}
    ${result.misconceptions?.length ? `<p><strong>Correct this:</strong> ${esc(result.misconceptions[0])}</p>` : ''}
    ${result.needsReview ? `<div class="review-flag" style="margin-top:8px">${icon('eye')} Saved to your review list so you can check it with your teacher.</div>` : ''}
    ${q.explain && q.explain !== result.feedback?.text && !result.needsReview ? `<p style="opacity:.85"><strong>Why:</strong> ${esc(q.explain)}</p>` : ''}
    ${showModel && q.model ? `<div class="model-answer" style="margin-top:10px"><div class="model-answer__label">A strong answer</div>${esc(q.model)}</div>` : ''}
  </div>`;
}

export function marksLabel(question) {
  const marks = maxMarks(question);
  return `${marks} ${marks === 1 ? 'mark' : 'marks'}`;
}

/**
 * Wire a single question with its own submit button. Used by inline lesson
 * checks and by the tutor.
 */
export function bindQuickQuestion({ scope, question, button, target, onMarked, allowRetry = true }) {
  bindAnswerInput(scope, question);
  button?.addEventListener('click', () => {
    const response = readAnswer(scope, question);
    const empty = Array.isArray(response) ? response.length === 0 : !String(response).trim();
    if (empty) {
      target.innerHTML = `<div class="feedback feedback--info">${icon('info')}<p style="margin-top:4px">Write an answer first. Even a partial idea is useful.</p></div>`;
      return;
    }
    const result = markQuestion(question, response);
    target.innerHTML = renderResult(result, question);
    if (onMarked) onMarked(result, response);
    if (!allowRetry && button) button.disabled = true;
  });
}

export function scoreStrip(results) {
  const awarded = results.reduce((s, r) => s + r.awarded, 0);
  const max = results.reduce((s, r) => s + r.max, 0);
  const pct = max ? Math.round((awarded / max) * 100) : 0;
  return `<div class="row" style="gap:12px;margin-top:14px">
    <div style="flex:1">${progressBar(pct)}</div>
    <strong style="font-size:.84rem">${awarded}/${max} marks</strong>
  </div>`;
}
