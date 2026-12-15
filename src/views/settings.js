import {
  esc, icon, avatar, pageHead, progressBar, subjectIcon, rerender, toast, openModal, closeModal,
} from '../ui.js';
import {
  store, activeProfile, updateProfile, createProfile, switchProfile, listProfiles,
  deleteActiveProfile, resetProgress, exportData, importData, mutate,
} from '../store.js';
import { SUBJECTS, SCHOOL_SOURCE, allTopics, parseCurriculumCsv, makeCustomTopic } from '../curriculum.js';
import { levelInfo } from '../engines/progress.js';
import { computeMastery } from '../engines/mastery.js';
import { geminiConfigured, verifyGeminiKey } from '../engines/gemini.js';
import {
  readGeminiKey, saveGeminiKey, clearGeminiKey, looksLikeGeminiKey, geminiKeyStatus,
} from '../engines/api-key.js';
import { GEMINI_MODEL } from '../config.js';
import { EXAM_BOARDS } from '../../data/exam-boards.js';

const ACCENTS = [
  { id: 'violet', colour: 'linear-gradient(135deg,#6a4bff,#9b5cff)', level: 1, name: 'Violet' },
  { id: 'coral', colour: 'linear-gradient(135deg,#ff7a5c,#ff5fa2)', level: 2, name: 'Coral' },
  { id: 'teal', colour: 'linear-gradient(135deg,#0fae9c,#7ed957)', level: 5, name: 'Teal' },
  { id: 'amber', colour: 'linear-gradient(135deg,#ffb020,#ff6a5c)', level: 8, name: 'Amber' },
  { id: 'blue', colour: 'linear-gradient(135deg,#3b82f6,#6a4bff)', level: 12, name: 'Blue' },
];

function examBoardFields(profile, subjects) {
  if (!subjects.length) {
    return '<p class="small muted" style="margin:0">You have no subjects selected yet. Pick subjects in the Your subjects card above.</p>';
  }
  return `<div class="stack" style="gap:10px">${subjects.map((s) => `<div class="field" style="margin:0"><label for="board-${s.id}">${esc(s.name)}</label><select class="select" data-exam-board="${s.id}" id="board-${s.id}"><option value="">Not set</option>${EXAM_BOARDS.map((b) => `<option value="${b.id}" ${profile?.examBoards?.[s.id] === b.id ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select></div>`).join('')}</div>`;
}

export function renderSettings() {
  const state = store.state;
  const profile = activeProfile();
  const info = levelInfo(state.xp ?? 0);
  const profiles = listProfiles();
  const geminiKey = readGeminiKey();
  const geminiStatus = geminiKeyStatus(geminiKey);
  const geminiOn = geminiStatus.active;
  const hasKey = geminiStatus.hasKey;
  const maskedKey = geminiStatus.masked;
  const selectedSubjects = SUBJECTS.filter((s) => (profile?.subjects ?? []).includes(s.id));
  const boardsSet = selectedSubjects.filter((s) => profile?.examBoards?.[s.id]).length;

  return `${pageHead('Account', 'Settings', 'Your profile, your data and how REVIX behaves.', `<a class="btn btn--ghost" href="#/curriculum">${icon('book')} Curriculum</a>`)}

  <div class="grid" style="grid-template-columns:1fr 1fr">
    <section class="card">
      <div class="row" style="gap:14px;margin-bottom:16px">
        ${avatar(profile?.name, profile?.accent, 'avatar--lg')}
        <div style="flex:1">
          <div class="card__title">${esc(profile?.name ?? 'Learner')}</div>
          <div class="card__sub"><span data-profile-year-label>Year ${profile?.year ?? 10}</span> · Level ${info.level} · ${esc(info.title)}</div>
        </div>
        <button class="btn btn--sm btn--ghost" data-edit-profile>${icon('edit')} Edit</button>
      </div>
      <div class="field">
        <label>Display name</label>
        <input class="input" data-profile-name value="${esc(profile?.name ?? '')}" maxlength="40">
      </div>
      <div class="field"><label>Profile accent</label>
        <div class="accent-row">
          ${ACCENTS.map((a) => {
            const unlocked = info.level >= a.level;
            return `<button class="accent-swatch ${profile?.accent === a.id ? 'is-active' : ''}" style="background:${a.colour}" data-accent="${a.id}" ${unlocked ? '' : 'disabled'} title="${unlocked ? a.name : `Unlocks at level ${a.level}`}" aria-label="${a.name}${unlocked ? '' : ` locked until level ${a.level}`}">${unlocked ? '' : icon('lock')}</button>`;
          }).join('')}
        </div>
      </div>
      <p class="tiny muted">Accents unlock as you level. Cosmetic only: they do not affect learning.</p>
      <button class="btn btn--primary" data-save-profile>Save profile</button>
      <hr class="divider">
      <div class="card__title" style="font-size:.9rem;margin-bottom:4px">Switching learner</div>
      <p class="tiny muted">Useful on a shared computer. Each learner has a separate profile and progress.</p>
      <div class="stack" style="gap:6px;margin-bottom:10px">
        ${profiles.map((p) => `<div class="row row--between" style="padding:8px 10px;border:1px solid ${p.id === profile?.id ? 'var(--brand)' : 'var(--line)'};border-radius:11px">
          <span class="row" style="gap:8px">${avatar(p.name, p.accent)}<span><strong style="font-size:.84rem;display:block">${esc(p.name)}</strong><span class="tiny muted" data-profile-row-year="${p.id}">Year ${p.year}</span></span></span>
          ${p.id === profile?.id ? '<span class="pill pill--brand">Active</span>' : `<button class="btn btn--sm btn--ghost" data-switch="${p.id}">Switch</button>`}
        </div>`).join('')}
      </div>
      <button class="btn btn--ghost btn--sm" data-add-profile>${icon('plus')} Add another learner</button>
    </section>

    <div class="stack">
      <section class="card">
        <div class="card__head"><div><div class="card__title">Study year</div><div class="card__sub">Change your year group. Your progress is kept.</div></div><span class="pill pill--brand" data-year-pill>Year ${profile?.year ?? 10}</span></div>
        <div class="year-tabs" style="width:100%">
          <button type="button" class="${profile?.year === 10 ? 'is-active' : ''}" data-set-year="10" style="flex:1">Year 10</button>
          <button type="button" class="${profile?.year === 11 ? 'is-active' : ''}" data-set-year="11" style="flex:1">Year 11</button>
        </div>
        <p class="tiny muted" style="margin:10px 0 0">Your year label changes, and your year’s topics appear first in each subject.</p>
      </section>

      <section class="card">
        <div class="card__head"><div><div class="card__title">Your subjects</div><div class="card__sub">Pick the subjects you study. Exam board settings follow this list.</div></div><span class="pill pill--slate" data-subjects-count>${selectedSubjects.length} selected</span></div>
        <div class="subject-pick">
          ${SUBJECTS.map((s) => `<button type="button" class="${(profile?.subjects ?? []).includes(s.id) ? 'is-on' : ''}" data-settings-subject="${s.id}">${esc(s.name)}</button>`).join('')}
        </div>
        <p class="tiny muted" style="margin:10px 0 0">All ${SUBJECTS.length} subjects stay in your curriculum map. This list controls which subjects appear first and which exam boards are shown.</p>
      </section>

      <section class="card">
        <div class="card__head"><div><div class="card__title">Exam boards</div><div class="card__sub">Set the board for each subject you study</div></div><span class="pill pill--slate" data-boards-set>${boardsSet} of ${selectedSubjects.length} set</span></div>
        <p class="small muted">This records the board you study. REVIX topic maps are broad GCSE areas; content and set texts vary by board and school. Check your board’s specification for the exact topic list.</p>
        <div data-exam-board-fields>${examBoardFields(profile, selectedSubjects)}</div>
        <p class="tiny muted" style="margin:10px 0 0">You can change this at any time.</p>
      </section>

      <section class="card">
        <div class="card__head"><div><div class="card__title">Experience</div><div class="card__sub">Small settings that make REVIX easier to use</div></div></div>
        <div class="settings-row">
          <div class="settings-row__main"><div class="settings-row__label">Reduce motion</div><div class="settings-row__sub">Turns off animations and transitions.</div></div>
          <button class="switch ${state.settings?.reduceMotion ? 'is-on' : ''}" data-toggle="reduceMotion" aria-label="Reduce motion" aria-pressed="${Boolean(state.settings?.reduceMotion)}"></button>
        </div>
        <div class="settings-row">
          <div class="settings-row__main"><div class="settings-row__label">Show the exam timer</div><div class="settings-row__sub">A timer to practise pacing. It never submits for you.</div></div>
          <button class="switch ${state.settings?.timer ? 'is-on' : ''}" data-toggle="timer" aria-label="Show exam timer" aria-pressed="${Boolean(state.settings?.timer)}"></button>
        </div>
      </section>

      <section class="card">
        <div class="card__head"><div><div class="card__title">Your data</div><div class="card__sub">Stored on this device, under this profile</div></div></div>
        <p class="small muted">Progress is saved automatically after every action. Export a backup to move it to another device or keep it safe.</p>
        <div class="row row--wrap" style="gap:8px">
          <button class="btn btn--ghost" data-export>${icon('download')} Export progress</button>
          <label class="btn btn--ghost" style="cursor:pointer">${icon('upload')} Import progress<input type="file" accept="application/json,.json" data-import hidden></label>
        </div>
        <hr class="divider">
        <div class="card__title" style="font-size:.9rem;margin-bottom:4px">Reset this profile</div>
        <p class="tiny muted">This erases progress, evidence, cards and achievements for ${esc(profile?.name ?? 'this learner')}. It cannot be undone. Export first.</p>
        <button class="btn btn--danger btn--sm" data-reset>${icon('trash')} Reset progress</button>
        <button class="btn btn--ghost btn--sm" data-delete-profile>${icon('trash')} Delete profile</button>
      </section>

      <section class="card">
        <div class="card__head"><div><div class="card__title">AI tutor</div><div class="card__sub">Optional Google Gemini connection</div></div><span class="pill ${geminiOn ? 'pill--teal' : 'pill--slate'}">${geminiOn ? 'Gemini connected' : hasKey ? 'Key saved' : 'Local mode'}</span></div>
        <p class="small muted">${geminiOn ? 'Gemini answers general tutor questions from the open lesson when no question is active, and falls back to the built-in tutor if a request fails. Hints, quizzes and all help with an active question stay local.' : hasKey ? 'A key is saved, but it is not active. Replace it with a real key or remove it.' : 'The tutor works on this device from the lesson content. It does not need a key or the internet.'}</p>
        <div class="row row--between row--wrap" style="gap:10px;padding:10px 12px;border:1px solid var(--line);border-radius:12px;margin-bottom:12px">
          <div>
            <strong style="font-size:.86rem">${hasKey ? 'Key saved on this device' : 'No key saved'}</strong>
            <div class="tiny muted">${hasKey ? `${esc(maskedKey)} · model ${esc(GEMINI_MODEL)}` : 'The built-in tutor is active.'}</div>
            ${hasKey && !geminiOn ? '<div class="tiny error-text" style="margin-top:4px">This key is a placeholder. Replace it with a real key or remove it.</div>' : ''}
          </div>
          <span class="tiny muted">${geminiOn ? 'Active' : hasKey ? 'Check key' : 'Optional'}</span>
        </div>
        <div class="field">
          <label for="gemini-key">${hasKey ? 'Replace your Gemini key' : 'Gemini API key'}</label>
          <input id="gemini-key" class="input" type="password" data-gemini-key placeholder="AIza..." autocomplete="off" spellcheck="false">
          <span class="hint">The key stays in this browser. It is not in the code, the repository or your progress export.</span>
        </div>
        <div class="row row--wrap" style="gap:8px">
          <button class="btn btn--primary btn--sm" data-gemini-save>Save key</button>
          <button class="btn btn--ghost btn--sm" data-gemini-test>Test key</button>
          ${hasKey ? '<button class="btn btn--danger btn--sm" data-gemini-remove>Remove key</button>' : ''}
        </div>
        <div data-gemini-feedback></div>
        <div class="callout callout--exam" style="margin:14px 0 0">
          <span class="callout__icon">${icon('sparkles')}</span>
          <div>
            <h4>How to get a key</h4>
            <ol class="tiny" style="margin:6px 0 0;padding-left:18px">
              <li>Open <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Google AI Studio</a> and sign in.</li>
              <li>Select <strong>Create API key</strong> and copy the key.</li>
              <li>Paste it above, select <strong>Save key</strong>, then <strong>Test key</strong>.</li>
            </ol>
            <p class="tiny" style="margin:6px 0 0">You can also add a key during first start. Leave it empty to use the built-in tutor.</p>
          </div>
        </div>
        <div class="callout callout--exam" style="margin-bottom:0">
          <span class="callout__icon">${icon('shield')}</span>
          <div><h4>Keep your key private</h4><p class="tiny" style="margin:4px 0 0">The key is saved in this browser and sent only to Google. It is shared by all learner profiles in this browser. Anyone who uses this browser profile can use it. Do not add a key on a shared computer. Use a restricted key with a low quota. When Gemini answers, the question and lesson context are sent to Google.</p></div>
        </div>
      </section>

      <section class="card card--soft">
        <div class="card__head"><div><div class="card__title">Privacy</div><div class="card__sub">Built for school-age learners</div></div>${icon('shield', 'muted')}</div>
        <ul class="fact-list">
          <li>No REVIX account is sent to a server. Progress stays in this browser.</li>
          <li>No advertising, tracking pixels or third-party analytics.</li>
          <li>Your profile stores a display name, year group, selected subjects, exam boards, accent and optional Gemini key. Use a first name or nickname.</li>
          <li>Exports contain everything in the profile, so store backups somewhere private.</li>
          <li>${geminiOn ? 'Gemini is connected with a key saved in this browser. General tutor questions and lesson context are sent to Google Gemini. Work on active questions stays local.' : 'Tutor answers come from the local lesson content. No external AI service is connected.'}</li>
          <li>Your Gemini key, if you add one, is stored in this browser only. It is not in the code, the repository or a progress export.</li>
        </ul>
      </section>
    </div>
  </div>`;
}

export function bindSettings(root) {
  const state = store.state;
  root.querySelectorAll('[data-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.toggle;
      mutate((draft) => { draft.settings[key] = !draft.settings[key]; });
      document.documentElement.classList.toggle('reduce-motion', Boolean(store.state.settings.reduceMotion));
      rerender();
    });
  });

  const refreshBoardCount = () => {
    const profile = activeProfile();
    const selected = SUBJECTS.filter((s) => (profile?.subjects ?? []).includes(s.id));
    const set = selected.filter((s) => profile?.examBoards?.[s.id]).length;
    const pill = root.querySelector('[data-boards-set]');
    if (pill) pill.textContent = `${set} of ${selected.length} set`;
  };
  const bindExamBoards = (scope = root) => {
    scope.querySelectorAll('[data-exam-board]').forEach((select) => {
      select.addEventListener('change', () => {
        const subjectId = select.dataset.examBoard;
        const subjectName = SUBJECTS.find((s) => s.id === subjectId)?.name ?? 'Subject';
        const examBoards = { ...(activeProfile()?.examBoards ?? {}) };
        if (select.value) examBoards[subjectId] = select.value;
        else delete examBoards[subjectId];
        updateProfile({ examBoards });
        refreshBoardCount();
        toast(select.value ? `${subjectName} exam board set.` : `${subjectName} exam board cleared.`);
      });
    });
  };
  bindExamBoards(root);

  root.querySelectorAll('[data-set-year]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const year = Number(btn.dataset.setYear);
      const profile = activeProfile();
      if (profile?.year === year) return;
      updateProfile({ year });
      root.querySelectorAll('[data-set-year]').forEach((b) => b.classList.toggle('is-active', Number(b.dataset.setYear) === year));
      const yearPill = root.querySelector('[data-year-pill]');
      if (yearPill) yearPill.textContent = `Year ${year}`;
      const yearLabel = root.querySelector('[data-profile-year-label]');
      if (yearLabel) yearLabel.textContent = `Year ${year}`;
      const rowYear = root.querySelector(`[data-profile-row-year="${profile?.id}"]`);
      if (rowYear) rowYear.textContent = `Year ${year}`;
      toast(`Study year set to Year ${year}.`);
    });
  });

  root.querySelectorAll('[data-settings-subject]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.settingsSubject;
      const current = [...(activeProfile()?.subjects ?? [])];
      const next = current.includes(id) ? current.filter((s) => s !== id) : [...current, id];
      updateProfile({ subjects: next });
      btn.classList.toggle('is-on', next.includes(id));
      const countPill = root.querySelector('[data-subjects-count]');
      if (countPill) countPill.textContent = `${next.length} selected`;
      const fields = root.querySelector('[data-exam-board-fields]');
      if (fields) {
        fields.innerHTML = examBoardFields(activeProfile(), SUBJECTS.filter((s) => next.includes(s.id)));
        bindExamBoards(fields);
      }
      refreshBoardCount();
    });
  });

  const geminiInput = root.querySelector('[data-gemini-key]');
  const geminiFeedback = root.querySelector('[data-gemini-feedback]');
  const showGeminiFeedback = (message, tone = '') => {
    if (!geminiFeedback) return;
    geminiFeedback.innerHTML = message
      ? `<div class="feedback ${tone ? `feedback--${tone}` : ''}" style="margin-top:10px">${icon(tone === 'bad' ? 'alert' : 'check')}<p style="margin-top:4px">${esc(message)}</p></div>`
      : '';
  };
  const keyValue = () => geminiInput?.value.trim() || readGeminiKey();

  root.querySelector('[data-gemini-save]')?.addEventListener('click', () => {
    const value = geminiInput?.value.trim() ?? '';
    if (!value) { toast('Paste your Gemini key first.'); return; }
    if (!saveGeminiKey(value)) { toast('Could not save the key in this browser.'); return; }
    toast(looksLikeGeminiKey(value) ? 'Gemini key saved on this device.' : 'Key saved. It does not look like a usual Google key, so test it now.');
    rerender();
  });

  root.querySelector('[data-gemini-test]')?.addEventListener('click', async () => {
    const value = keyValue();
    if (!value) { toast('Paste your Gemini key first.'); return; }
    const btn = root.querySelector('[data-gemini-test]');
    const label = btn?.innerHTML ?? 'Test key';
    if (btn) { btn.disabled = true; btn.textContent = 'Testing…'; }
    showGeminiFeedback('');
    let saved = false;
    try {
      await verifyGeminiKey({ apiKey: value });
      saved = saveGeminiKey(value);
      if (saved) toast('Gemini key works and is saved on this device.');
      else showGeminiFeedback('The key works, but this browser blocked saving it. Use Save key.', 'bad');
    } catch (error) {
      const message = error?.message ?? 'The key did not work.';
      showGeminiFeedback(message, 'bad');
      toast(esc(message));
    } finally {
      if (btn) { btn.disabled = false; btn.innerHTML = label; }
    }
    if (saved) rerender();
  });

  root.querySelector('[data-gemini-remove]')?.addEventListener('click', () => {
    openModal({
      title: 'Remove the Gemini key?',
      sub: 'The tutor will use the built-in local tutor. You can add a key again at any time.',
      footer: '<button class="btn btn--ghost" data-cancel>Keep key</button><button class="btn btn--danger" data-confirm>Remove key</button>',
    });
    const modal = document.querySelector('.modal');
    modal.querySelector('[data-cancel]').onclick = closeModal;
    modal.querySelector('[data-confirm]').onclick = () => {
      clearGeminiKey();
      closeModal();
      toast('Gemini key removed.');
      rerender();
    };
  });

  root.querySelector('[data-save-profile]')?.addEventListener('click', () => {
    const name = root.querySelector('[data-profile-name]')?.value.trim();
    if (!name) { toast('Add a display name first.'); return; }
    updateProfile({ name });
    toast('Profile saved.');
    rerender();
  });

  root.querySelectorAll('[data-accent]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.disabled) return;
      updateProfile({ accent: btn.dataset.accent });
      rerender();
    });
  });

  root.querySelectorAll('[data-switch]').forEach((btn) => {
    btn.addEventListener('click', () => {
      switchProfile(btn.dataset.switch);
      location.hash = '#/dashboard';
      rerender();
    });
  });

  root.querySelector('[data-add-profile]')?.addEventListener('click', () => {
    openModal({
      title: 'Add another learner',
      sub: 'Each learner gets a separate profile on this device.',
      body: `<div class="field"><label>Display name</label><input class="input" data-new-name placeholder="First name or nickname" maxlength="40"></div>
        <div class="field"><label>Year group</label><select class="select" data-new-year><option value="10">Year 10</option><option value="11">Year 11</option></select></div>
        <p class="hint">Pick one subject now. You can add more later.</p>
        <div class="subject-pick" data-new-subjects>${SUBJECTS.filter((s) => s.library).map((s, i) => `<button type="button" class="${i === 0 ? 'is-on' : ''}" data-subject="${s.id}">${esc(s.name)}</button>`).join('')}</div>`,
      footer: `<button class="btn btn--ghost" data-cancel>Cancel</button><button class="btn btn--primary" data-create>Create profile</button>`,
    });
    const modal = document.querySelector('.modal');
    modal.querySelector('[data-cancel]').onclick = closeModal;
    modal.querySelectorAll('[data-subject]').forEach((btn) => btn.addEventListener('click', () => btn.classList.toggle('is-on')));
    modal.querySelector('[data-create]').onclick = () => {
      const name = modal.querySelector('[data-new-name]').value.trim();
      if (!name) { toast('Add a name first.'); return; }
      const subjects = [...modal.querySelectorAll('[data-subject].is-on')].map((b) => b.dataset.subject);
      createProfile({ name, year: Number(modal.querySelector('[data-new-year]').value), subjects });
      closeModal();
      location.hash = '#/dashboard';
      rerender();
    };
  });

  root.querySelector('[data-export]')?.addEventListener('click', () => {
    const blob = new Blob([exportData()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `revix-${(activeProfile()?.name ?? 'learner').toLowerCase().replace(/\s+/g, '-')}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast('Progress exported.');
  });

  root.querySelector('[data-import]')?.addEventListener('change', async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const result = importData(text, { replace: false });
    if (!result.ok) toast(result.error);
    else { toast('Progress imported.'); rerender(); }
  });

  root.querySelector('[data-reset]')?.addEventListener('click', () => {
    openModal({
      title: 'Reset all progress?',
      sub: 'This cannot be undone. Export a backup first if you might want it later.',
      body: '<p class="small">Lessons, evidence, flashcards, XP and achievements will be erased for this profile.</p>',
      footer: '<button class="btn btn--ghost" data-cancel>Keep my progress</button><button class="btn btn--danger" data-confirm>Reset everything</button>',
    });
    const modal = document.querySelector('.modal');
    modal.querySelector('[data-cancel]').onclick = closeModal;
    modal.querySelector('[data-confirm]').onclick = () => { resetProgress(); closeModal(); rerender(); };
  });

  root.querySelector('[data-delete-profile]')?.addEventListener('click', () => {
    openModal({
      title: 'Delete this profile?',
      sub: 'The profile and all of its progress will be removed from this device.',
      footer: '<button class="btn btn--ghost" data-cancel>Cancel</button><button class="btn btn--danger" data-confirm>Delete profile</button>',
    });
    const modal = document.querySelector('.modal');
    modal.querySelector('[data-cancel]').onclick = closeModal;
    modal.querySelector('[data-confirm]').onclick = () => {
      deleteActiveProfile();
      closeModal();
      if (!activeProfile()) bootFresh();
      else { location.hash = '#/dashboard'; rerender(); }
    };
  });

  root.querySelector('[data-edit-profile]')?.addEventListener('click', () => {
    root.querySelector('[data-profile-name]')?.focus();
  });
}

function bootFresh() {
  document.dispatchEvent(new CustomEvent('revix:boot'));
}

/* ---------------- curriculum ---------------- */

export function renderCurriculum() {
  const state = store.state;
  const topics = allTopics(state);
  const libraryCount = topics.filter((t) => !t.outline).length;
  const mapCount = topics.filter((t) => t.outline && t.source === 'revix-map').length;
  const imported = state.customTopics ?? [];

  return `${pageHead('Curriculum', 'Curriculum and imports', 'Your school’s subject offer is the source of truth. The topic map and lesson library are clearly separate.', `<a class="btn btn--ghost" href="#/subjects">${icon('arrowLeft')} Subjects</a>`)}

  <div class="grid" style="grid-template-columns:1.25fr .9fr">
    <section class="card">
      <div class="card__head"><div><div class="card__title">${esc(SCHOOL_SOURCE.name)}</div><div class="card__sub">${esc(SCHOOL_SOURCE.scope)}</div></div><span class="source-badge">${icon('check')} School source</span></div>
      <p class="small muted">The upload lists ${SUBJECTS.length} subjects taught in Year 10 and Year 11. It does not include the school’s topic sequence or objectives. REVIX adds a separate GCSE topic map for every subject (outlines with objectives) and a core library of ${libraryCount} full lessons.</p>
      <div class="callout callout--exam" style="margin:14px 0">
        <span class="callout__icon">${icon('info')}</span>
        <div><h4>What is missing from the upload</h4><ul style="margin:6px 0 0;padding-left:18px;font-size:.84rem">${SCHOOL_SOURCE.missing.map((m) => `<li>${esc(m)}</li>`).join('')}</ul></div>
      </div>
      <div class="row row--wrap" style="gap:8px">
        <span class="source-badge">${icon('book')} ${libraryCount} REVIX core lessons</span>
        <span class="source-badge source-badge--soft">${icon('map')} ${mapCount} topic map entries</span>
        <span class="source-badge source-badge--soft">${icon('plus')} ${imported.length} imported topic${imported.length === 1 ? '' : 's'}</span>
      </div>
    </section>

    <section class="card">
      <div class="card__head"><div><div class="card__title">Import your topic list</div><div class="card__sub">CSV: subject, topic, objectives. Optional header row: subject,year,title,summary,objectives</div></div></div>
      <textarea class="textarea import-area" data-import-text placeholder="Mathematics,Solving inequalities,Solve linear inequalities; Represent solutions on a number line
Biology,Cell transport,Diffusion; Osmosis; Active transport"></textarea>
      <div class="row row--between row--wrap" style="margin-top:10px">
        <label class="btn btn--sm btn--ghost" style="cursor:pointer">${icon('upload')} Choose CSV<input type="file" accept=".csv,text/csv,text/plain" data-import-file hidden></label>
        <button class="btn btn--sm btn--primary" data-import-run>Import topics</button>
      </div>
      <div data-import-feedback></div>
      <hr class="divider">
      <p class="tiny muted" style="margin:0">A header row is optional. Use the exact subject names from the table, or a new subject name. Imported topics become study outlines: objectives and your notes, without invented lessons.</p>
    </section>
  </div>

  <section class="card" style="margin-top:20px">
    <div class="card__head"><div><div class="card__title">Subject coverage</div><div class="card__sub">${SUBJECTS.length} subjects from your school document</div></div></div>
    <div style="overflow-x:auto">
      <table class="curr-table">
        <thead><tr><th>Subject</th><th>Years</th><th class="num">Lessons</th><th class="num">Topic map</th><th class="num">Imported</th><th>Source</th></tr></thead>
        <tbody>
          ${SUBJECTS.map((s) => {
            const core = topics.filter((t) => t.subject === s.id && !t.outline).length;
            const map = topics.filter((t) => t.subject === s.id && t.outline && t.source === 'revix-map').length;
            const custom = imported.filter((t) => t.subject === s.id).length;
            const sourcePill = core
              ? '<span class="pill pill--teal">Library</span>'
              : map
                ? '<span class="pill pill--amber">Topic map</span>'
                : '<span class="pill pill--slate">Map only</span>';
            return `<tr>
              <td><span class="row" style="gap:8px"><span class="subj-icon ${s.tone}" style="width:28px;height:28px;border-radius:9px;font-size:.7rem">${esc(s.code)}</span><strong>${esc(s.name)}</strong></span></td>
              <td class="tiny muted">${s.years.join(' & ')}</td>
              <td class="num">${core || '—'}</td>
              <td class="num">${map || '—'}</td>
              <td class="num">${custom || '—'}</td>
              <td>${sourcePill}</td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>
  </section>

  ${imported.length ? `<section class="card" style="margin-top:20px">
    <div class="card__head"><div><div class="card__title">Imported topics</div><div class="card__sub">Outlines built from your upload</div></div></div>
    <div class="stack" style="gap:8px">
      ${imported.map((t) => {
        const subject = SUBJECTS.find((s) => s.id === t.subject);
        return `<div class="row row--between row--wrap" style="padding:10px;border:1px solid var(--line);border-radius:12px">
          <div><strong style="font-size:.86rem">${esc(t.title)}</strong><div class="tiny muted">${esc(subject?.name ?? t.subject)} · ${t.objectives?.length ?? 0} objectives · outline only</div></div>
          <div class="row" style="gap:6px"><a class="btn btn--sm btn--ghost" href="#/topic/${t.id}">Open</a><button class="btn btn--sm btn--danger" data-remove-topic="${t.id}">Remove</button></div>
        </div>`;
      }).join('')}
    </div>
  </section>` : ''}

  <div class="note" style="margin-top:20px">${icon('info')}<div><strong>Why the layers are separate.</strong> Your school document defines which subjects are taught. The REVIX topic map adds broad GCSE topic outlines. The REVIX core library supplies full example lessons aligned to GCSE subject content. Both are labelled as REVIX content everywhere, so they are never mistaken for your school’s own scheme of work.</div></div>`;
}

export function bindCurriculum(root) {
  root.querySelector('[data-import-file]')?.addEventListener('change', async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const area = root.querySelector('[data-import-text]');
    if (area) area.value = text;
    toast('File loaded. Check it, then import.');
  });

  root.querySelector('[data-import-run]')?.addEventListener('click', () => {
    const text = root.querySelector('[data-import-text]')?.value ?? '';
    const feedback = root.querySelector('[data-import-feedback]');
    if (!text.trim()) { toast('Paste your topic list first.'); return; }
    const { rows, errors } = parseCurriculumCsv(text);
    if (!rows.length) {
      feedback.innerHTML = `<div class="feedback feedback--bad" style="margin-top:10px">${icon('alert')}<p style="margin-top:4px">No valid rows found. Use “subject, topic, objective; objective”.</p></div>`;
      return;
    }
    const created = rows.map((row, i) => makeCustomTopic(row, i));
    mutate((state) => {
      state.customTopics ??= [];
      state.customTopics.push(...created);
      state.imports ??= [];
      state.imports.push({ at: new Date().toISOString(), count: created.length, name: 'Pasted CSV' });
    });
    feedback.innerHTML = `<div class="feedback feedback--good" style="margin-top:10px">${icon('check')}<p style="margin-top:4px">${created.length} topic${created.length === 1 ? '' : 's'} imported as outlines.${errors.length ? ` ${errors.length} row${errors.length === 1 ? '' : 's'} skipped.` : ''}</p></div>`;
    setTimeout(() => rerender(), 700);
  });

  root.querySelectorAll('[data-remove-topic]').forEach((btn) => {
    btn.addEventListener('click', () => {
      mutate((state) => {
        state.customTopics = (state.customTopics ?? []).filter((t) => t.id !== btn.dataset.removeTopic);
      });
      rerender();
    });
  });
}

/* ---------------- onboarding ---------------- */

const onboard = {
  step: 1, name: '', year: 10, subjects: ['maths', 'biology', 'chemistry', 'physics'],
  accent: 'violet', error: '', key: '', keyFeedback: '', examBoards: {},
};

export function renderOnboarding() {
  const progressDots = [1, 2, 3, 4, 5].map((n) => `<span class="${onboard.step >= n ? 'is-on' : ''}"></span>`).join('');
  const coreSubjects = SUBJECTS.filter((s) => s.library);

  const stepBody = () => {
    if (onboard.step === 1) {
      return `<div class="field">
        <label for="ob-name">What should REVIX call you?</label>
        <input id="ob-name" class="input" data-ob-name value="${esc(onboard.name)}" maxlength="40" placeholder="First name or nickname" autocomplete="given-name">
        <span class="hint">A first name or nickname is enough. You can change it later.</span>
      </div>
      <div class="field">
        <label>What year are you in?</label>
        <div class="year-tabs" style="width:100%">
          <button type="button" class="${onboard.year === 10 ? 'is-active' : ''}" data-ob-year="10" style="flex:1">Year 10</button>
          <button type="button" class="${onboard.year === 11 ? 'is-active' : ''}" data-ob-year="11" style="flex:1">Year 11</button>
        </div>
      </div>`;
    }
    if (onboard.step === 2) {
      return `<p class="small muted">Choose the subjects you want to see first. All ${SUBJECTS.length} school subjects are still in your curriculum map.</p>
        <div class="subject-pick" data-ob-subjects>
          ${coreSubjects.map((s) => `<button type="button" class="${onboard.subjects.includes(s.id) ? 'is-on' : ''}" data-ob-subject="${s.id}">${esc(s.name)}</button>`).join('')}
        </div>
        <div class="note" style="margin-top:14px">${icon('info')}<div>Your school document lists ${SUBJECTS.length} subjects. REVIX now has a topic map for every subject and full lessons for ${coreSubjects.length} of them. This is REVIX content, not your school’s scheme of work.</div></div>`;
    }
    if (onboard.step === 3) {
      return `<p class="small muted">Choose a colour for your profile. More unlock as you level up.</p>
        <div class="avatar-pick" style="margin-bottom:18px">
          ${ACCENTS.map((a) => `<button type="button" style="background:${a.colour}" class="${onboard.accent === a.id ? 'is-active' : ''}" data-ob-accent="${a.id}" aria-label="${a.name}">${esc(onboard.name.slice(0, 1).toUpperCase() || 'R')}</button>`).join('')}
        </div>
        <div class="card card--tint">
          <div class="card__title" style="margin-bottom:6px">Ready, ${esc(onboard.name || 'learner')}</div>
          <p class="small muted" style="margin:0">Year ${onboard.year} · ${onboard.subjects.length} subjects selected · ${SUBJECTS.length} subjects in your school curriculum.</p>
        </div>`;
    }
    if (onboard.step === 4) {
      const chosen = SUBJECTS.filter((s) => onboard.subjects.includes(s.id));
      return `<p class="small muted">Set the exam board for each subject you picked. This is optional. You can change it later in Settings.</p>
        ${chosen.length
          ? `<div class="stack" style="gap:10px">${chosen.map((s) => `<div class="field" style="margin:0"><label for="ob-board-${s.id}">${esc(s.name)}</label><select class="select" data-ob-board="${s.id}" id="ob-board-${s.id}"><option value="">Not sure / not set</option>${EXAM_BOARDS.map((b) => `<option value="${b.id}" ${onboard.examBoards[s.id] === b.id ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select></div>`).join('')}</div>`
          : '<p class="small muted">No subjects selected. Go back and pick at least one.</p>'}
        <div class="note" style="margin-top:14px">${icon('info')}<div>REVIX topic maps are broad GCSE areas, not board-specific specifications. Content varies by board and school. The board setting records what you study.</div></div>`;
    }
    return `<p class="small muted">REVIX works without a key. The built-in tutor answers from your lessons. If you want fuller answers, connect your own Google Gemini key. This step is optional.</p>
      <div class="callout callout--exam" style="margin:14px 0">
        <span class="callout__icon">${icon('sparkles')}</span>
        <div>
          <h4>Get a key</h4>
          <ol class="tiny" style="margin:6px 0 0;padding-left:18px">
            <li>Open <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Google AI Studio</a> in a new tab.</li>
            <li>Sign in with your Google account.</li>
            <li>Select <strong>Create API key</strong> and copy it.</li>
            <li>Paste it below and select <strong>Test key</strong>.</li>
          </ol>
        </div>
      </div>
      <div class="field">
        <label for="ob-key">Gemini API key (optional)</label>
        <input id="ob-key" class="input" type="password" data-ob-key value="${esc(onboard.key)}" placeholder="AIza..." autocomplete="off" spellcheck="false">
        <span class="hint">The key stays in this browser. It is not in the code or the repository. Leave it empty to use the built-in tutor.</span>
      </div>
      <div class="row row--wrap" style="gap:8px">
        <button type="button" class="btn btn--ghost btn--sm" data-ob-test-key>Test key</button>
        <span class="tiny muted" data-ob-key-feedback>${esc(onboard.keyFeedback)}</span>
      </div>`;
  };

  return `<div class="onboard">
    <div class="onboard__art">
      <div class="logo">
        <span class="logo__mark" aria-hidden="true"></span>
        <span class="logo__word">REVIX</span>
      </div>
      <div>
        <h1>Make learning <em>stick</em>.</h1>
        <p>Not another flashcard app. REVIX teaches a topic, checks your understanding and remembers what you need to revisit.</p>
        <div class="onboard__points">
          <div class="onboard__point"><span>${icon('book')}</span><span>Short lessons that build real understanding.</span></div>
          <div class="onboard__point"><span>${icon('target')}</span><span>Skills Checks that explain your gaps, not just a score.</span></div>
          <div class="onboard__point"><span>${icon('refresh')}</span><span>Spaced reviews that keep knowledge alive.</span></div>
        </div>
      </div>
      <div class="onboard__foot">Your progress stays on this device. No ads. No tracking.</div>
    </div>
    <div class="onboard__form">
      <div class="onboard__form-inner">
        <div class="onboard__step">Step ${onboard.step} of 5</div>
        <h2>${onboard.step === 1 ? 'Let’s set you up' : onboard.step === 2 ? 'Pick your subjects' : onboard.step === 3 ? 'Make it yours' : onboard.step === 4 ? 'Exam boards' : 'Connect AI tutor'}</h2>
        <div class="onboard__dots">${progressDots}</div>
        ${onboard.error ? `<p class="error-text">${esc(onboard.error)}</p>` : ''}
        ${stepBody()}
        <div class="onboard__actions">
          ${onboard.step > 1 ? '<button class="btn btn--ghost" data-ob-back>Back</button>' : ''}
          <button class="btn btn--primary" style="flex:1" data-ob-next>${onboard.step === 5 ? 'Start learning' : 'Continue'} ${icon('arrowRight')}</button>
        </div>
        <p class="hint" style="margin-top:14px">You can change all of this later in Settings.</p>
      </div>
    </div>
  </div>`;
}

export function bindOnboarding(root) {
  const nameField = root.querySelector('[data-ob-name]');
  nameField?.addEventListener('input', () => { onboard.name = nameField.value; });

  const keyField = root.querySelector('[data-ob-key]');
  keyField?.addEventListener('input', () => {
    onboard.key = keyField.value;
    onboard.keyFeedback = '';
  });

  root.querySelectorAll('[data-ob-year]').forEach((btn) => btn.addEventListener('click', () => {
    onboard.year = Number(btn.dataset.obYear);
    rerender();
  }));
  root.querySelectorAll('[data-ob-subject]').forEach((btn) => btn.addEventListener('click', () => {
    const id = btn.dataset.obSubject;
    onboard.subjects = onboard.subjects.includes(id)
      ? onboard.subjects.filter((s) => s !== id)
      : [...onboard.subjects, id];
    btn.classList.toggle('is-on');
  }));
  root.querySelectorAll('[data-ob-accent]').forEach((btn) => btn.addEventListener('click', () => {
    onboard.accent = btn.dataset.obAccent;
    rerender();
  }));
  root.querySelectorAll('[data-ob-board]').forEach((select) => select.addEventListener('change', () => {
    onboard.examBoards[select.dataset.obBoard] = select.value;
  }));

  root.querySelector('[data-ob-test-key]')?.addEventListener('click', async () => {
    const field = root.querySelector('[data-ob-key]');
    const value = field?.value.trim() ?? '';
    const feedback = root.querySelector('[data-ob-key-feedback]');
    const btn = root.querySelector('[data-ob-test-key]');
    if (!value) {
      onboard.keyFeedback = 'Paste a key first.';
      if (feedback) feedback.textContent = onboard.keyFeedback;
      return;
    }
    const label = btn?.innerHTML ?? 'Test key';
    if (btn) { btn.disabled = true; btn.textContent = 'Testing…'; }
    if (feedback) feedback.textContent = '';
    try {
      await verifyGeminiKey({ apiKey: value });
      onboard.key = value;
      onboard.keyFeedback = 'The key works.';
      if (feedback) feedback.textContent = onboard.keyFeedback;
    } catch (error) {
      onboard.keyFeedback = error?.message ?? 'The key did not work.';
      if (feedback) feedback.textContent = onboard.keyFeedback;
    } finally {
      if (btn) { btn.disabled = false; btn.innerHTML = label; }
    }
  });

  root.querySelector('[data-ob-back]')?.addEventListener('click', () => {
    onboard.step = Math.max(1, onboard.step - 1);
    onboard.error = '';
    rerender();
  });

  root.querySelector('[data-ob-next]')?.addEventListener('click', () => {
    if (nameField) onboard.name = nameField.value.trim();
    if (onboard.step === 1 && !onboard.name) {
      onboard.error = 'Add a name or nickname to continue.';
      rerender();
      return;
    }
    if (onboard.step === 2 && !onboard.subjects.length) {
      onboard.error = 'Choose at least one subject.';
      rerender();
      return;
    }
    if (onboard.step < 5) {
      onboard.step += 1;
      onboard.error = '';
      rerender();
      return;
    }
    const keyInput = root.querySelector('[data-ob-key]');
    const key = keyInput?.value.trim() ?? onboard.key.trim();
    if (key) {
      if (saveGeminiKey(key)) toast(geminiConfigured(key) ? 'Gemini key saved on this device.' : 'Key saved. Test it in Settings.');
      else toast('Could not save the key in this browser. You can add it later in Settings.');
    }
    const examBoards = Object.fromEntries(
      Object.entries(onboard.examBoards).filter(([id, board]) => board && onboard.subjects.includes(id)),
    );
    createProfile({
      name: onboard.name,
      year: onboard.year,
      accent: onboard.accent,
      subjects: onboard.subjects,
      examBoards,
    });
    onboard.step = 1;
    onboard.key = '';
    onboard.keyFeedback = '';
    onboard.examBoards = {};
    location.hash = '#/dashboard';
    document.dispatchEvent(new CustomEvent('revix:boot'));
  });
}
