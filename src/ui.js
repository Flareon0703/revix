/** Small UI helpers: escaping, icons, rings, cards, toasts and modals. */

import { STATUS_META } from './engines/mastery.js';

export function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v18H6a2 2 0 0 1-2-2z"/><path d="M8 3v18"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5z"/><path d="m3 13 9 5 9-5"/><path d="m3 17 9 5 9-5"/>',
  chart: '<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/>',
  sparkles: '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15v4"/><path d="M17 17h4"/>',
  flame: '<path d="M12 3c4 4 6 6 6 10a6 6 0 0 1-12 0c0-2 1-4 3-6 0 2 1 3 2 3 1-3 1-5 1-7z"/>',
  trophy: '<path d="M8 21h8"/><path d="M12 17v4"/><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 5H4v2a3 3 0 0 0 3 3"/><path d="M17 5h3v2a3 3 0 0 1-3 3"/>',
  arrowRight: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
  arrowLeft: '<path d="M19 12H5"/><path d="m11 18-6-6 6-6"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  close: '<path d="M6 6l12 12"/><path d="M18 6 6 18"/>',
  play: '<path d="m8 5 11 7-11 7z"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.5"/><path d="M9 2h6"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  exam: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/>',
  fix: '<path d="m3 21 6-6"/><path d="m14 4 6 6-4 4-6-6z"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 3v6h-6"/>',
  upload: '<path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M4 20h16"/>',
  download: '<path d="M12 4v12"/><path d="m7 11 5 5 5-5"/><path d="M4 20h16"/>',
  trash: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 14h10l1-14"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 21c1.2-3.5 3.6-5 7-5s5.8 1.5 7 5"/><path d="M17 5a3 3 0 0 1 0 6"/><path d="M18 16c2 .6 3.3 2.2 4 5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/>',
  alert: '<path d="M12 3 2 21h20z"/><path d="M12 9v5"/><path d="M12 17h.01"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  star: '<path d="m12 3 2.8 5.8 6.2.9-4.5 4.4 1.1 6.2L12 17.4 6.4 20.3l1.1-6.2L3 9.7l6.2-.9z"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  chevronRight: '<path d="m9 6 6 6-6 6"/>',
  send: '<path d="m22 2-9 9"/><path d="M22 2 15 22l-4-9-9-4z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  edit: '<path d="M4 20h4l11-11-4-4L4 16z"/><path d="m14 5 4 4"/>',
  lightbulb: '<path d="M9 18h6"/><path d="M10 21h4"/><path d="M12 3a6 6 0 0 0-3 11v2h6v-2a6 6 0 0 0-3-11z"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.01M3 12h.01M3 18h.01"/>',
  shield: '<path d="M12 3 5 6v6c0 5 3.5 7.5 7 9 3.5-1.5 7-4 7-9V6z"/><path d="m9 12 2 2 4-4"/>',
  eye: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  quote: '<path d="M9 7H5v6h4c0 3-1.5 4-4 5"/><path d="M19 7h-4v6h4c0 3-1.5 4-4 5"/>',
  map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/>',
};

export function icon(name, cls = '') {
  const body = ICONS[name] ?? ICONS.info;
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

export function svgDefs() {
  return `<svg class="svg-defs" aria-hidden="true" width="0" height="0" style="position:absolute">
    <defs>
      <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#6a4bff"/><stop offset="60%" stop-color="#9b5cff"/><stop offset="100%" stop-color="#ff7a9c"/>
      </linearGradient>
      <linearGradient id="ringTeal" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#0fae9c"/><stop offset="100%" stop-color="#7ed957"/>
      </linearGradient>
      <linearGradient id="ringAmber" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#ffb020"/><stop offset="100%" stop-color="#ff6a5c"/>
      </linearGradient>
    </defs>
  </svg>`;
}

export function ring(pct, { size = 132, stroke = 10, tone = 'brand', label = null, sub = null, dark = false } = {}) {
  const value = Math.max(0, Math.min(100, Math.round(pct || 0)));
  const r = 50 - stroke / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (value / 100) * c;
  const grad = tone === 'teal' ? 'ringTeal' : tone === 'amber' ? 'ringAmber' : 'ringGrad';
  return `<div class="ring ${tone === 'teal' ? 'ring--teal' : ''} ${dark ? 'ring--on-dark' : ''}" style="width:${size}px;height:${size}px" role="img" aria-label="${value} percent">
    <svg width="${size}" height="${size}" viewBox="0 0 100 100">
      <circle class="ring__track" cx="50" cy="50" r="${r}" stroke-width="${stroke}"/>
      <circle class="ring__value" cx="50" cy="50" r="${r}" stroke-width="${stroke}"
        stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}" stroke="url(#${grad})"/>
    </svg>
    <div class="ring__label">
      <div>
        <div class="ring__pct">${label ?? `${value}%`}</div>
        ${sub ? `<div class="ring__sub">${esc(sub)}</div>` : ''}
      </div>
    </div>
  </div>`;
}

export function masteryPill(status) {
  const meta = STATUS_META[status] ?? STATUS_META['not-started'];
  return `<span class="mpill m-${status}">${esc(meta.label)}</span>`;
}

export function subjectIcon(subject, { large = false } = {}) {
  if (!subject) return '';
  return `<span class="subj-icon ${large ? 'subj-icon--lg' : ''} ${subject.tone ?? ''}" aria-hidden="true">${esc(subject.code ?? 'Rx')}</span>`;
}

export function subjectTone(subjectIdOrObject) {
  const subject = typeof subjectIdOrObject === 'string' ? { tone: `s-${subjectIdOrObject}` } : subjectIdOrObject;
  return subject?.tone ?? 's-maths';
}

export function progressBar(pct, { thin = false, tone = '' } = {}) {
  const value = Math.max(0, Math.min(100, Math.round(pct || 0)));
  return `<div class="progress ${thin ? 'progress--thin' : ''} ${tone ? `progress--${tone}` : ''}" role="progressbar" aria-valuenow="${value}" aria-valuemin="0" aria-valuemax="100"><span style="width:${value}%"></span></div>`;
}

export function emptyState({ iconName = 'sparkles', title, text, action = '' }) {
  return `<div class="empty">
    <div class="empty__icon">${icon(iconName)}</div>
    <h3>${esc(title)}</h3>
    <p>${esc(text)}</p>
    ${action}
  </div>`;
}

export function stat(label, value, foot = '', iconName = null) {
  return `<div class="stat">
    <div class="stat__label">${iconName ? icon(iconName) : ''}<span>${esc(label)}</span></div>
    <div class="stat__value">${value}</div>
    ${foot ? `<div class="stat__foot">${esc(foot)}</div>` : ''}
  </div>`;
}

export function pageHead(eyebrow, title, sub = '', actions = '') {
  return `<header class="page-head">
    <div>
      ${eyebrow ? `<span class="eyebrow">${esc(eyebrow)}</span>` : ''}
      <h1>${esc(title)}</h1>
      ${sub ? `<p>${esc(sub)}</p>` : ''}
    </div>
    ${actions ? `<div class="row row--wrap">${actions}</div>` : ''}
  </header>`;
}

export function initials(name = '') {
  return String(name).trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() ?? '').join('') || 'R';
}

const ACCENTS = {
  violet: 'linear-gradient(135deg,#6a4bff,#9b5cff)',
  coral: 'linear-gradient(135deg,#ff7a5c,#ff5fa2)',
  teal: 'linear-gradient(135deg,#0fae9c,#7ed957)',
  amber: 'linear-gradient(135deg,#ffb020,#ff6a5c)',
  blue: 'linear-gradient(135deg,#3b82f6,#6a4bff)',
};

export function accentGradient(accent) {
  return ACCENTS[accent] ?? ACCENTS.violet;
}

export function avatar(name, accent = 'violet', cls = '') {
  return `<span class="avatar ${cls}" style="background:${accentGradient(accent)}">${esc(initials(name))}</span>`;
}

export function formatDate(iso, { short = false } = {}) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  if (short) return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function relativeDay(iso) {
  if (!iso) return 'not yet';
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  if (diff <= 0) return 'today';
  if (diff === 1) return 'yesterday';
  if (diff < 7) return `${diff} days ago`;
  if (diff < 30) return `${Math.floor(diff / 7)} week${diff < 14 ? '' : 's'} ago`;
  return formatDate(iso, { short: true });
}

export function toast(message, { tone = 'default' } = {}) {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const el = document.createElement('div');
  el.className = `toast ${tone === 'xp' ? 'toast--xp' : ''}`;
  el.innerHTML = `${icon('sparkles')}<span>${message}</span>`;
  root.appendChild(el);
  setTimeout(() => {
    el.classList.add('is-out');
    setTimeout(() => el.remove(), 300);
  }, 3600);
}

export function openModal({ title, sub = '', body = '', footer = '', wide = false }) {
  const root = document.getElementById('modal-root');
  if (!root) return null;
  root.innerHTML = `<div class="modal-backdrop" data-close="true">
    <div class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}" style="${wide ? 'width:min(760px,100%)' : ''}">
      <h2>${esc(title)}</h2>
      ${sub ? `<p class="modal__sub">${esc(sub)}</p>` : ''}
      <div class="modal__body">${body}</div>
      ${footer ? `<div class="modal__foot">${footer}</div>` : ''}
    </div>
  </div>`;
  const backdrop = root.firstElementChild;
  backdrop.addEventListener('click', (event) => {
    if (event.target === backdrop || event.target.dataset.close === 'true') closeModal();
  });
  const firstInput = backdrop.querySelector('input, textarea, button');
  if (firstInput) setTimeout(() => firstInput.focus(), 40);
  return backdrop.querySelector('.modal');
}

export function closeModal() {
  const root = document.getElementById('modal-root');
  if (root) root.innerHTML = '';
}

export function rerender() {
  document.dispatchEvent(new CustomEvent('revix:rerender'));
}

export function confettiBurst() {
  if (document.documentElement.classList.contains('reduce-motion')) return;
  const colors = ['#6a4bff', '#9b5cff', '#ff7a9c', '#c7ff6b', '#0fae9c', '#ffb020'];
  for (let i = 0; i < 26; i += 1) {
    const dot = document.createElement('span');
    const size = 6 + Math.random() * 6;
    dot.style.cssText = `position:fixed;z-index:300;pointer-events:none;left:50%;top:45%;width:${size}px;height:${size}px;border-radius:${Math.random() > 0.5 ? '50%' : '2px'};background:${colors[i % colors.length]};transform:translate(-50%,-50%);transition:transform .9s cubic-bezier(.2,.8,.3,1),opacity .9s ease`;
    document.body.appendChild(dot);
    requestAnimationFrame(() => {
      const angle = Math.random() * Math.PI * 2;
      const dist = 80 + Math.random() * 220;
      dot.style.transform = `translate(${Math.cos(angle) * dist}px, ${Math.sin(angle) * dist + 120}px) rotate(${Math.random() * 540}deg)`;
      dot.style.opacity = '0';
    });
    setTimeout(() => dot.remove(), 1100);
  }
}

export function plural(n, single, multi = `${single}s`) {
  return `${n} ${n === 1 ? single : multi}`;
}

export function formatMinutes(mins) {
  if (!mins) return '0 min';
  if (mins < 60) return `${Math.round(mins)} min`;
  const h = Math.floor(mins / 60);
  const m = Math.round(mins % 60);
  return m ? `${h} h ${m} min` : `${h} h`;
}

export function statusMeta(status) {
  return STATUS_META[status] ?? STATUS_META['not-started'];
}
