/**
 * REVIX marking engine
 * --------------------
 * Marks answers by meaning, not by exact wording.
 *
 * Question types
 *  - mcq      single or multiple choice
 *  - gap      one-word / short fill in the gap
 *  - numeric  calculation with tolerance and optional unit
 *  - algebra  algebraic expression / equation equivalence (sampled evaluation)
 *  - short / extended  marking points, each with accepted phrasings
 *
 * A marking point:
 *   { id, text, marks, accept: ['phrase', ...], groups: [['a','b'], ...],
 *     pattern: '\\d+', minWords: 20, negatable: true }
 *
 * The engine credits paraphrases, partial answers and equivalent terminology.
 * It never awards a point when a negation changes the meaning. When it cannot
 * be sure, it says so with `needsReview` instead of guessing.
 */

const STOPWORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'of', 'to', 'in', 'on',
  'for', 'with', 'and', 'or', 'as', 'at', 'by', 'from', 'that', 'this', 'these', 'those', 'it',
  'its', 'their', 'they', 'them', 'we', 'you', 'your', 'i', 'can', 'will', 'would', 'should',
  'could', 'may', 'might', 'must', 'do', 'does', 'did', 'has', 'have', 'had', 'there', 'which',
  'who', 'when', 'where', 'how', 'than', 'then', 'so', 'such', 'also', 'very', 'more', 'most',
  'because', 'due', 'into', 'onto', 'about', 'between', 'through', 'during', 'over', 'under',
  'up', 'down', 'out', 'off', 'not', 'no', 'if', 'but', 'while', 'each', 'any', 'all', 'some',
]);

/** Safe, curated equivalences. Per-question `accept` lists do the heavy lifting. */
const SYNONYMS = {
  co2: 'carbon dioxide',
  o2: 'oxygen',
  h2o: 'water',
  'carbon dioxide': 'carbon dioxide',
  sunlight: 'light',
  light: 'light',
  glucose: 'glucose',
  sugar: 'glucose',
  rise: 'increase',
  rises: 'increase',
  rising: 'increase',
  increase: 'increase',
  fall: 'decrease',
  falls: 'decrease',
  falling: 'decrease',
  decrease: 'decrease',
  reduce: 'decrease',
  reduces: 'decrease',
  speed: 'rate',
  quicker: 'faster',
  faster: 'faster',
  energy: 'energy',
  power: 'energy',
  product: 'product',
  reactant: 'reactant',
  proton: 'proton',
  electron: 'electron',
  neutron: 'neutron',
  nucleus: 'nucleus',
};

const NEGATORS = new Set([
  'not', 'no', 'never', 'cannot', 'cant', 'without', 'lacks', 'lack', 'fails', 'fail',
  'neither', 'nor', 'none', 'nothing', 'isnt', 'arent', 'doesnt', 'dont', 'didnt', 'wont',
]);

export function normalise(input) {
  if (input == null) return '';
  return String(input)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ß/g, 'ss')
    .replace(/œ/g, 'oe')
    .replace(/æ/g, 'ae')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[×✕]/g, ' x ')
    .replace(/÷/g, ' / ')
    .replace(/[–—−]/g, '-')
    .replace(/%/g, ' percent ')
    .replace(/₂/g, '2')
    .replace(/₃/g, '3')
    .replace(/₄/g, '4')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    // Keep decimal points, but treat every other full stop as a space.
    .replace(/(\d)\.(\d)/g, '$1\u0001$2')
    .replace(/[^a-z0-9\u0001^+\-*/=<>.\s]/g, ' ')
    .replace(/\./g, ' ')
    .replace(/\u0001/g, '.')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenize(input) {
  return normalise(input).split(' ').filter(Boolean);
}

export function stem(word) {
  if (!word) return '';
  let w = word;
  if (w.length > 4 && w.endsWith('ies')) w = `${w.slice(0, -3)}y`;
  else if (w.length > 4 && w.endsWith('ing')) w = w.slice(0, -3);
  else if (w.length > 3 && w.endsWith('ed')) w = w.slice(0, -2);
  else if (w.length > 4 && /(?:ch|sh|ss|x|z)es$/.test(w)) w = w.slice(0, -2);
  else if (w.length > 4 && w.endsWith('es') && w.slice(0, -1).endsWith('e')) w = w.slice(0, -1);
  else if (w.length > 3 && w.endsWith('oes')) w = w.slice(0, -2);
  else if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) w = w.slice(0, -1);
  return w;
}

export function wordCount(input) {
  return tokenize(input).length;
}

function contentWords(phrase) {
  return tokenize(phrase).filter((w) => !STOPWORDS.has(w) && w.length > 1);
}

function isNegated(tokens, matchIndex, phraseWords) {
  const start = Math.max(0, matchIndex - 3);
  for (let i = start; i < matchIndex; i += 1) {
    if (NEGATORS.has(tokens[i])) return true;
  }
  // "without sunlight" style
  return phraseWords.some((w) => NEGATORS.has(w));
}

/** Find a phrase in the answer. Returns { hit, strong, index } */
function findPhrase(normAnswer, tokens, phrase) {
  const normPhrase = normalise(phrase);
  if (!normPhrase) return { hit: false, strong: false };

  // 1. exact phrase
  const idx = ` ${normAnswer} `.indexOf(` ${normPhrase} `);
  if (idx !== -1) {
    const tokenIndex = ` ${normAnswer} `.slice(0, idx).trim().split(' ').filter(Boolean).length;
    // A negated sentence must not earn the point ("water does not move into the cell").
    if (isNegated(tokens, tokenIndex, [])) return { hit: false, strong: false, negated: true };
    return { hit: true, strong: true, index: tokenIndex };
  }

  // 2. all content words present, no order requirement (paraphrase)
  const words = contentWords(normPhrase);
  if (!words.length) return { hit: false, strong: false };
  const positions = [];
  for (const word of words) {
    const canonical = SYNONYMS[word] ?? word;
    const canonicalWords = tokenize(canonical);
    let found = -1;
    for (let i = 0; i < tokens.length; i += 1) {
      const tokenCanonical = SYNONYMS[tokens[i]] ?? tokens[i];
      if (stem(tokens[i]) === stem(word) || stem(tokenCanonical) === stem(word)) { found = i; break; }
      if (canonicalWords.length > 1 && canonicalWords.every((cw, j) => stem(tokens[i + j] ?? '') === stem(cw))) {
        found = i; break;
      }
    }
    if (found === -1) return { hit: false, strong: false };
    positions.push(found);
  }
  const first = Math.min(...positions);
  if (positions.some((p) => isNegated(tokens, p, []))) return { hit: false, strong: false, negated: true };
  return { hit: true, strong: false, index: first, partial: words.length > 1 };
}

function pointMatched(point, normAnswer, tokens, rawAnswer) {
  let hit = false;
  let strong = true;

  if (point.pattern) {
    try {
      const re = new RegExp(point.pattern, 'i');
      if (re.test(rawAnswer)) hit = true;
      else return { hit: false, strong: false };
    } catch {
      return { hit: false, strong: false };
    }
  } else if (point.groups?.length) {
    for (const group of point.groups) {
      const results = group.map((phrase) => findPhrase(normAnswer, tokens, phrase));
      const best = results.find((r) => r.hit);
      if (!best) return { hit: false, strong: false, negated: results.some((r) => r.negated) };
      if (!best.strong) strong = false;
    }
    hit = true;
  } else {
    const accepts = point.accept ?? [];
    let negated = false;
    for (const phrase of accepts) {
      const found = findPhrase(normAnswer, tokens, phrase);
      if (found.negated) negated = true;
      if (found.hit) {
        hit = true;
        if (!found.strong) strong = false;
        break;
      }
    }
    if (!hit) return { hit: false, strong: false, negated };
  }

  if (point.minWords && wordCount(rawAnswer) < point.minWords) {
    return { hit: false, strong: false, tooShort: true };
  }
  return { hit, strong };
}

/** Parse a number students may write: 3/4, 75%, 1.5e3, 3 x 10^4, 0.75 */
export function parseNumber(input) {
  if (input == null) return null;
  let s = String(input).toLowerCase().replace(/,/g, '').replace(/£|\$/g, '').trim();
  if (!s) return null;
  const percent = /%|percent/.test(s);
  s = s.replace(/%|percent/g, ' ').trim();
  const sci = s.match(/(-?\d+(?:\.\d+)?)\s*(?:x|×|\*)\s*10\s*\^?\s*(-?\d+)/);
  if (sci) return { value: Number(sci[1]) * 10 ** Number(sci[2]), percent };
  const e = s.match(/(-?\d+(?:\.\d+)?)\s*e\s*(-?\d+)/);
  if (e) return { value: Number(e[1]) * 10 ** Number(e[2]), percent };
  const frac = s.match(/^(-?\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/);
  if (frac && Number(frac[2]) !== 0) return { value: Number(frac[1]) / Number(frac[2]), percent };
  const num = s.match(/-?\d+(?:\.\d+)?/);
  if (!num) return null;
  let value = Number(num[0]);
  if (percent) value /= 100;
  return { value, percent, raw: s };
}

export function numbersClose(a, b, tolerance = Math.max(0.005, Math.abs(b) * 0.005)) {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return false;
  return Math.abs(a - b) <= tolerance + 1e-9;
}

/* ---------------- algebra ---------------- */

function normaliseMaths(expr) {
  return String(expr)
    .toLowerCase()
    .replace(/[\u2212–—]/g, '-')
    .replace(/[×·]/g, '*')
    .replace(/÷/g, '/')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/\s+/g, '')
    .replace(/(\d)([a-z(])/g, '$1*$2')
    .replace(/([a-z)])(\()/g, '$1*$2')
    .replace(/\)([a-z0-9])/g, ')*$1')
    .replace(/([a-z])(\d)/g, '$1*$2');
}

function tokenizeMaths(expr) {
  const src = normaliseMaths(expr);
  const tokens = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (/\d|\./.test(ch)) {
      let num = ch;
      i += 1;
      while (i < src.length && /[\d.]/.test(src[i])) { num += src[i]; i += 1; }
      tokens.push({ type: 'num', value: Number(num) });
    } else if (/[a-z]/.test(ch)) {
      let name = ch;
      i += 1;
      while (i < src.length && /[a-z]/.test(src[i])) { name += src[i]; i += 1; }
      tokens.push({ type: 'var', value: name });
    } else if ('+-*/^()'.includes(ch)) {
      tokens.push({ type: 'op', value: ch });
      i += 1;
    } else if (ch === '=') {
      tokens.push({ type: 'eq', value: ch });
      i += 1;
    } else {
      throw new Error(`Unexpected character ${ch}`);
    }
  }
  return tokens;
}

/** Recursive-descent evaluator. Supports + - * / ^ parentheses and variables. */
function evaluateMaths(expr, vars) {
  const tokens = tokenizeMaths(expr);
  let pos = 0;
  const peek = () => tokens[pos];
  const eat = (value) => {
    if (tokens[pos]?.value === value) { pos += 1; return true; }
    return false;
  };

  function primary() {
    const t = peek();
    if (!t) throw new Error('Unexpected end');
    if (t.type === 'num') { pos += 1; return t.value; }
    if (t.type === 'var') {
      pos += 1;
      if (!(t.value in vars)) throw new Error(`Unknown variable ${t.value}`);
      return vars[t.value];
    }
    if (t.value === '(') {
      pos += 1;
      const v = expression();
      if (!eat(')')) throw new Error('Missing bracket');
      return v;
    }
    if (t.value === '-') { pos += 1; return -primary(); }
    if (t.value === '+') { pos += 1; return primary(); }
    throw new Error(`Unexpected token ${t.value}`);
  }

  function power() {
    let base = primary();
    if (eat('^')) base **= power();
    return base;
  }

  function term() {
    let value = power();
    for (;;) {
      if (eat('*')) value *= power();
      else if (eat('/')) value /= power();
      else break;
    }
    return value;
  }

  function expression() {
    let value = term();
    for (;;) {
      if (eat('+')) value += term();
      else if (eat('-')) value -= term();
      else break;
    }
    return value;
  }

  const result = expression();
  if (pos !== tokens.length) throw new Error('Unexpected trailing input');
  return result;
}

function splitEquation(expr) {
  const parts = String(expr).split('=');
  if (parts.length === 1) return [parts[0], '0'];
  if (parts.length === 2) return parts;
  return null;
}

export function algebraEquivalent(a, b, vars = ['x']) {
  const A = splitEquation(a);
  const B = splitEquation(b);
  if (!A || !B) return false;
  const samples = [0.37, 1.73, -2.11, 2.5];
  const aIsEquation = String(a).includes('=');
  const bIsEquation = String(b).includes('=');
  const left = [];
  const right = [];

  for (const sample of samples) {
    const env = Object.fromEntries(vars.map((v, i) => [v, sample + i * 0.41]));
    try {
      const l = evaluateMaths(A[0], env) - evaluateMaths(A[1], env);
      const r = evaluateMaths(B[0], env) - evaluateMaths(B[1], env);
      if (!Number.isFinite(l) || !Number.isFinite(r)) return false;
      left.push(l);
      right.push(r);
    } catch {
      return false;
    }
  }

  if (!aIsEquation && !bIsEquation) {
    return left.every((l, i) => Math.abs(l - right[i]) <= 1e-6 * (1 + Math.abs(l) + Math.abs(right[i])));
  }

  // Equations: compare their residuals. Equivalent equations differ only by a
  // constant factor (for example 3x + 1 = 7 and x = 2).
  const tolerance = (l, r) => 1e-6 * (1 + Math.abs(l) + Math.abs(r));
  const allZero = (arr) => arr.every((v) => Math.abs(v) <= 1e-9);
  if (allZero(left) && allZero(right)) return true;
  const pivot = right.findIndex((v) => Math.abs(v) > 1e-9);
  if (pivot === -1) return false;
  const scale = left[pivot] / right[pivot];
  if (!Number.isFinite(scale) || Math.abs(scale) < 1e-9) return false;
  return left.every((l, i) => Math.abs(l - scale * right[i]) <= tolerance(l, scale * right[i]));
}

/* ---------------- main ---------------- */

function confidenceFor({ type, awarded, max, tokens, negated, misconception, parseFailed }) {
  if (parseFailed) return 'low';
  if (type === 'mcq' || type === 'numeric' || type === 'algebra') return 'high';
  if (misconception) return 'low';
  if (negated) return 'medium';
  if (awarded === 0 && tokens.length >= 9) return 'medium';
  if (awarded > 0 && awarded < max && tokens.length >= 25) return 'medium';
  return 'high';
}

function feedbackFor({ awarded, max, points, misconceptions, needsReview, type }) {
  if (awarded >= max) {
    return { title: 'Full marks', text: 'You said everything the mark scheme needs.' };
  }
  if (awarded === 0) {
    if (needsReview) {
      return {
        title: 'Saved for review',
        text: 'This answer was hard to mark automatically. We have kept it to check with your teacher rather than guess.',
      };
    }
    return {
      title: 'Not quite yet',
      text: misconceptions.length
        ? `There is a key idea to correct: ${misconceptions[0]}`
        : `Look at the mark scheme below. ${points.filter((p) => !p.hit).map((p) => p.text).slice(0, 2).join('; ')}.`,
    };
  }
  return {
    title: 'Part marks',
    text: `You earned ${awarded} of ${max}. Check the points you missed and add them next time.`,
  };
}

/**
 * Mark one question.
 * @param {object} question
 * @param {string|number|string[]} response
 * @param {{ now?: Date }} [opts]
 */
export function markQuestion(question, response, opts = {}) {
  const now = opts.now ?? new Date();
  const type = question?.type ?? 'short';
  const raw = Array.isArray(response) ? response.join(' ') : response == null ? '' : String(response);
  const trimmed = raw.trim();
  const empty = trimmed.length === 0;
  const tokens = tokenize(trimmed);

  const base = {
    questionId: question?.id ?? null,
    type,
    empty,
    awarded: 0,
    max: 0,
    correct: null,
    confidence: 'high',
    needsReview: false,
    points: [],
    hits: [],
    missing: [],
    misconceptions: [],
    model: question?.model ?? '',
    explanation: question?.explain ?? '',
    summary: '',
    at: now.toISOString(),
  };

  if (empty) {
    const max = maxMarks(question);
    return {
      ...base,
      max,
      correct: false,
      confidence: 'high',
      summary: 'No answer given.',
      feedback: { title: 'No answer', text: 'Give it a try next time. A blank answer cannot earn marks.' },
      points: (question?.points ?? []).map((p) => ({
        id: p.id, text: p.text, marks: marksOf(p), hit: false,
      })),
      missing: (question?.points ?? []).map((p) => p.text),
    };
  }

  /* ---------- multiple choice ---------- */
  if (type === 'mcq' || type === 'multi') {
    const answer = Array.isArray(question.answer) ? question.answer : [question.answer];
    const marks = question.marks ?? 1;
    let chosen = [];
    if (Array.isArray(response)) chosen = response.map(Number);
    else if (typeof response === 'number') chosen = [response];
    else {
      const n = Number(trimmed);
      chosen = Number.isFinite(n) ? [n] : [];
    }
    const correct = chosen.length === answer.length && answer.every((a) => chosen.includes(a));
    return {
      ...base,
      awarded: correct ? marks : 0,
      max: marks,
      correct,
      points: answer.map((a) => ({
        id: `opt-${a}`,
        text: question.options?.[a] ?? `Option ${a + 1}`,
        marks,
        hit: chosen.includes(a),
      })),
      hits: correct ? [question.options?.[answer[0]] ?? 'Correct option'] : [],
      missing: correct ? [] : [question.options?.[answer[0]] ?? 'Correct option'],
      feedback: correct
        ? { title: 'Correct', text: question.explain ?? 'That is the right idea.' }
        : {
            title: 'Not this time',
            text: question.explain ?? 'Look again at the key idea in the lesson.',
          },
      summary: correct ? 'Correct.' : 'Incorrect option chosen.',
      confidence: 'high',
    };
  }

  /* ---------- fill the gap ---------- */
  if (type === 'gap') {
    const accepts = question.accepts ?? (question.accept ? [question.accept] : []);
    const norm = normalise(trimmed).replace(/^(a|an|the)\s+/, '');
    const hit = accepts.some((a) => {
      const target = normalise(a).replace(/^(a|an|the)\s+/, '');
      if (norm === target) return true;
      return normalise(` ${norm} `).includes(` ${target} `) && target.split(' ').length > 0;
    });
    const marks = question.marks ?? 1;
    return {
      ...base,
      awarded: hit ? marks : 0,
      max: marks,
      correct: hit,
      points: [{ id: 'gap', text: question.accepts?.[0] ?? question.accept ?? 'Correct answer', marks, hit }],
      hits: hit ? [question.accepts?.[0] ?? question.accept] : [],
      missing: hit ? [] : [question.accepts?.[0] ?? question.accept],
      feedback: hit
        ? { title: 'Correct', text: question.explain ?? 'That is the right word.' }
        : { title: 'Not that word', text: question.explain ?? `The answer is “${question.accepts?.[0] ?? question.accept}”.` },
      summary: hit ? 'Correct.' : 'Incorrect word.',
      confidence: 'high',
    };
  }

  /* ---------- numbers ---------- */
  if (type === 'numeric') {
    const parsed = parseNumber(trimmed);
    const target = Number(question.answer);
    const tolerance = question.tolerance ?? Math.max(0.005, Math.abs(target) * 0.005);
    const alternatives = (question.acceptValues ?? []).map(Number);
    const ok = parsed != null && (numbersClose(parsed.value, target, tolerance)
      || alternatives.some((v) => numbersClose(parsed.value, v, tolerance)));
    const marks = question.marks ?? 1;

    let unitNote = '';
    if (ok && question.unit) {
      const givenUnit = normalise(trimmed).replace(/[\d.+\-/^=*]+/g, ' ').trim();
      const unit = normalise(question.unit);
      if (givenUnit && !givenUnit.includes(unit) && !unit.includes(givenUnit)) {
        unitNote = `Check the unit: the answer should be in ${question.unit}.`;
      }
    }

    const needsReview = parsed == null;
    return {
      ...base,
      awarded: ok ? marks : 0,
      max: marks,
      correct: ok,
      needsReview,
      confidence: needsReview ? 'low' : 'high',
      points: [{
        id: 'calc',
        text: `Correct value (${question.answer}${question.unit ? ` ${question.unit}` : ''}${tolerance ? `, ±${Math.round(tolerance * 1000) / 1000}` : ''})`,
        marks,
        hit: ok,
      }],
      hits: ok ? [`${parsed.value}${question.unit ? ` ${question.unit}` : ''}`] : [],
      missing: ok ? [] : [`${question.answer}${question.unit ? ` ${question.unit}` : ''}`],
      feedback: ok
        ? { title: 'Correct', text: unitNote || (question.explain ?? 'Your calculation is right.') }
        : needsReview
          ? { title: 'Could not read a number', text: 'Write your answer as a number so it can be checked.' }
          : { title: 'Not the right value', text: question.explain ?? `Work it through again. The answer is ${question.answer}.` },
      summary: ok ? 'Correct value.' : 'Incorrect value.',
    };
  }

  /* ---------- algebra ---------- */
  if (type === 'algebra') {
    const vars = question.vars ?? ['x'];
    const candidates = [question.answer, ...(question.accepts ?? [])].filter(Boolean);
    const ok = candidates.some((candidate) => algebraEquivalent(trimmed, candidate, vars));
    const marks = question.marks ?? 1;
    return {
      ...base,
      awarded: ok ? marks : 0,
      max: marks,
      correct: ok,
      points: [{ id: 'expr', text: question.answer, marks, hit: ok }],
      hits: ok ? [question.answer] : [],
      missing: ok ? [] : [question.answer],
      feedback: ok
        ? { title: 'Equivalent', text: question.explain ?? 'Your expression is mathematically equivalent.' }
        : { title: 'Not equivalent', text: question.explain ?? `Check your working. A correct form is ${question.answer}.` },
      summary: ok ? 'Equivalent expression.' : 'Not equivalent.',
      confidence: 'high',
    };
  }

  /* ---------- written answers ---------- */
  const configured = question.points ?? [];
  let negatedAny = false;
  const marked = configured.map((p) => {
    const result = pointMatched(p, normalise(trimmed), tokens, trimmed);
    if (result.negated) negatedAny = true;
    return {
      id: p.id,
      text: p.text,
      marks: marksOf(p),
      hit: Boolean(result.hit),
      strong: Boolean(result.strong),
    };
  });

  const misconceptions = [];
  for (const m of question.misconceptions ?? []) {
    const patterns = m.match ?? (m.accept ? [m.accept] : []);
    const found = patterns.some((phrase) => findPhrase(normalise(trimmed), tokens, phrase).hit);
    if (found) {
      misconceptions.push(m.note ?? m.text ?? phrase);
      if (m.blocks) {
        for (const blockedId of m.blocks) {
          const target = marked.find((x) => x.id === blockedId);
          if (target) target.hit = false;
        }
      }
    }
  }

  const max = marked.reduce((sum, p) => sum + p.marks, 0) || question.marks || 1;
  let awarded = marked.reduce((sum, p) => sum + (p.hit ? p.marks : 0), 0);
  awarded = Math.min(awarded, max);

  const confidence = confidenceFor({
    type, awarded, max, tokens, negated: negatedAny, misconception: misconceptions.length > 0, parseFailed: false,
  });
  const needsReview = confidence === 'low'
    || (awarded === 0 && tokens.length >= 9)
    || (misconceptions.length > 0 && awarded < max);

  const hits = marked.filter((p) => p.hit).map((p) => p.text);
  const missing = marked.filter((p) => !p.hit).map((p) => p.text);

  const summary = {
    title: awarded >= max ? 'Full marks' : awarded > 0 ? 'Part marks' : 'No marks',
    text: hits.length
      ? `You showed: ${hits.join('; ')}.${missing.length ? ` Still needed: ${missing.join('; ')}.` : ''}`
      : 'None of the mark scheme points were found in your answer.',
  };

  return {
    ...base,
    awarded,
    max,
    correct: awarded === max,
    confidence,
    needsReview,
    points: marked,
    hits,
    missing,
    misconceptions,
    feedback: feedbackFor({ awarded, max, points: marked, misconceptions, needsReview, type }),
    summary: {...summary, ok: awarded === max},
  };
}

export function marksOf(point) {
  return point?.marks ?? 1;
}

export function maxMarks(question) {
  if (!question) return 0;
  if (question.type === 'mcq' || question.type === 'multi' || question.type === 'numeric'
    || question.type === 'algebra' || question.type === 'gap') {
    return question.marks ?? 1;
  }
  if (question.points?.length) return question.points.reduce((sum, p) => sum + marksOf(p), 0);
  return question.marks ?? 1;
}

export function markSet(questions, answers, opts = {}) {
  const results = questions.map((q) => markQuestion(q, answers?.[q.id], opts));
  const awarded = results.reduce((sum, r) => sum + r.awarded, 0);
  const max = results.reduce((sum, r) => sum + r.max, 0);
  return {
    results,
    awarded,
    max,
    pct: max ? Math.round((awarded / max) * 100) : 0,
    needsReview: results.filter((r) => r.needsReview),
  };
}
