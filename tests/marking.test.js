import { describe, expect, test } from 'bun:test';
import {
  markQuestion, markSet, parseNumber, numbersClose, algebraEquivalent,
  normalise, wordCount, maxMarks,
} from '../src/engines/marking.js';

const photosynthesis = {
  id: 'bio-photosynthesis-q1',
  type: 'short',
  prompt: 'Explain why plants need sunlight.',
  marks: 3,
  points: [
    {
      id: 'p1',
      text: 'Sunlight provides energy',
      marks: 1,
      accept: ['provides energy', 'gives energy', 'supplies energy', 'energy from light', 'light energy'],
    },
    {
      id: 'p2',
      text: 'The energy is used for photosynthesis',
      marks: 1,
      accept: ['photosynthesis'],
    },
    {
      id: 'p3',
      text: 'Glucose is made',
      marks: 1,
      accept: ['glucose', 'sugar', 'carbohydrate'],
    },
  ],
  model: 'Sunlight provides the energy that chloroplasts use in photosynthesis to make glucose.',
};

describe('marking: accepted phrasing', () => {
  test('answer A gets appropriate credit', () => {
    const r = markQuestion(photosynthesis, 'Plants need sunlight because it provides energy for photosynthesis.');
    expect(r.awarded).toBe(2);
    expect(r.max).toBe(3);
    expect(r.points.find((p) => p.id === 'p1').hit).toBe(true);
    expect(r.points.find((p) => p.id === 'p2').hit).toBe(true);
    expect(r.points.find((p) => p.id === 'p3').hit).toBe(false);
    expect(r.confidence).toBe('high');
  });

  test('answer B gets appropriate credit with different wording', () => {
    const r = markQuestion(photosynthesis, 'Sunlight gives plants the energy they need to make glucose through photosynthesis.');
    expect(r.awarded).toBe(3);
    expect(r.correct).toBe(true);
  });

  test('a genuinely different, correct explanation is credited', () => {
    const r = markQuestion(
      photosynthesis,
      'Light energy is captured and used by the plant to produce sugar in photosynthesis.',
    );
    expect(r.awarded).toBeGreaterThanOrEqual(2);
    expect(r.points[0].hit).toBe(true);
  });

  test('empty answer earns 0 and is not flagged for review', () => {
    const r = markQuestion(photosynthesis, '   ');
    expect(r.awarded).toBe(0);
    expect(r.empty).toBe(true);
    expect(r.needsReview).toBe(false);
  });
});

describe('marking: accuracy and negation', () => {
  test('negated statement does not earn its point', () => {
    const r = markQuestion(photosynthesis, 'Sunlight does not provide energy for photosynthesis.');
    expect(r.points[0].hit).toBe(false);
    expect(r.points[1].hit).toBe(true);
    expect(r.awarded).toBe(1);
  });

  test('a false statement cannot earn a point through keyword matching', () => {
    const q = {
      id: 'q',
      type: 'short',
      marks: 1,
      points: [{ id: 'p1', text: 'Enzymes are not used up', marks: 1, accept: ['not used up', 'unchanged'] }],
      misconceptions: [
        { match: ['used up'], note: 'Enzymes are not used up in the reaction.', blocks: ['p1'] },
      ],
    };
    const r = markQuestion(q, 'Enzymes are used up in the reaction.');
    expect(r.awarded).toBe(0);
    expect(r.misconceptions.length).toBe(1);
    expect(r.needsReview).toBe(true);
  });

  test('long unrelated answer is flagged instead of being scored silently', () => {
    const r = markQuestion(
      photosynthesis,
      'Plants are living things and they grow in soil and need water and they are green and have leaves and roots.',
    );
    expect(r.awarded).toBe(0);
    expect(r.needsReview).toBe(true);
    expect(r.confidence).not.toBe('high');
  });

  test('a quote pattern point only earns marks when a quotation is used', () => {
    const q = {
      id: 'eng',
      type: 'extended',
      marks: 2,
      points: [
        { id: 'q', text: 'Uses a quotation', marks: 1, pattern: '["\u201c]' },
        { id: 'e', text: 'Explains the effect', marks: 1, accept: ['suggests', 'creates a sense', 'makes the reader'] },
      ],
    };
    expect(markQuestion(q, 'The poet says "the darkening sky" which suggests danger.').awarded).toBe(2);
    expect(markQuestion(q, 'The poet uses imagery of the sky.').awarded).toBe(0);
  });
});

describe('marking: choice, gap and numbers', () => {
  test('multiple choice', () => {
    const q = { id: 'm', type: 'mcq', options: ['A', 'B', 'C', 'D'], answer: 2, marks: 1, explain: 'C is right.' };
    expect(markQuestion(q, 2).correct).toBe(true);
    expect(markQuestion(q, '2').awarded).toBe(1);
    expect(markQuestion(q, 0).awarded).toBe(0);
    expect(markQuestion(q, 0).missing.length).toBe(1);
  });

  test('fill the gap accepts listed spellings', () => {
    const q = { id: 'g', type: 'gap', accepts: ['mitochondria', 'mitochondrion'], marks: 1 };
    expect(markQuestion(q, 'mitochondria').awarded).toBe(1);
    expect(markQuestion(q, 'Mitochondrion').awarded).toBe(1);
    expect(markQuestion(q, 'chloroplast').awarded).toBe(0);
  });

  test('numeric answers with units, fractions and percentages', () => {
    expect(numbersClose(parseNumber('12.5 N').value, 12.5)).toBe(true);
    expect(parseNumber('3/4').value).toBe(0.75);
    expect(parseNumber('75%').value).toBe(0.75);
    expect(parseNumber('1,250').value).toBe(1250);
    expect(parseNumber('3 x 10^4').value).toBe(30000);
    expect(parseNumber('2.5e3').value).toBe(2500);
    expect(parseNumber('no idea')).toBe(null);
  });

  test('numeric marking uses tolerance, not wording', () => {
    const q = { id: 'n', type: 'numeric', answer: 9.8, unit: 'N', marks: 1 };
    expect(markQuestion(q, '9.8').awarded).toBe(1);
    expect(markQuestion(q, '9.81 N').awarded).toBe(1);
    expect(markQuestion(q, '9').awarded).toBe(0);
    expect(markQuestion(q, 'about 9.8 newtons').awarded).toBe(1);
    expect(markQuestion(q, 'nine point eight').needsReview).toBe(true);
  });

  test('percentage questions accept either form', () => {
    const q = { id: 'p', type: 'numeric', answer: 0.25, marks: 1 };
    expect(markQuestion(q, '25%').awarded).toBe(1);
  });
});

describe('marking: algebra', () => {
  test('equivalent expressions pass', () => {
    expect(algebraEquivalent('2(x+3)', '2x+6')).toBe(true);
    expect(algebraEquivalent('(x+2)(x-2)', 'x^2 - 4')).toBe(true);
    expect(algebraEquivalent('x^2 + 5x + 6', '(x+2)(x+3)')).toBe(true);
    expect(algebraEquivalent('3x + 2x', '5x')).toBe(true);
    expect(algebraEquivalent('2x + 3', '2x + 4')).toBe(false);
    expect(algebraEquivalent('x^2', 'x + x')).toBe(false);
    expect(algebraEquivalent('not maths', 'x')).toBe(false);
  });

  test('algebra question marks by equivalence', () => {
    const q = { id: 'a', type: 'algebra', answer: '2x + 6', vars: ['x'], marks: 1 };
    expect(markQuestion(q, '(x + 3) * 2').awarded).toBe(1);
    expect(markQuestion(q, 'x + 6').awarded).toBe(0);
  });

  test('equations compare both sides', () => {
    expect(algebraEquivalent('3x + 1 = 7', 'x = 2')).toBe(true);
    expect(algebraEquivalent('3x + 1 = 7', 'x = 3')).toBe(false);
  });
});

describe('marking: sets, helpers and marks', () => {
  test('markSet totals, percentages and review list', () => {
    const set = markSet(
      [photosynthesis, { id: 'm', type: 'mcq', options: ['A', 'B'], answer: 0, marks: 1 }],
      { 'bio-photosynthesis-q1': 'Sunlight provides energy for photosynthesis.', m: 0 },
    );
    expect(set.awarded).toBe(3);
    expect(set.max).toBe(4);
    expect(set.pct).toBe(75);
    expect(set.needsReview.length).toBe(0);

    const unclear = markSet(
      [photosynthesis],
      { 'bio-photosynthesis-q1': 'Plants are living things and they grow in soil and they need water to live.' },
    );
    expect(unclear.needsReview.length).toBe(1);
  });

  test('max marks respects type', () => {
    expect(maxMarks(photosynthesis)).toBe(3);
    expect(maxMarks({ type: 'mcq', marks: 1 })).toBe(1);
    expect(maxMarks({ type: 'numeric', answer: 2, marks: 1 })).toBe(1);
  });

  test('normalisation and word count', () => {
    expect(normalise('  Plants   NEED  light! ')).toBe('plants need light');
    expect(normalise('Sunlight helps.')).toBe('sunlight helps');
    expect(normalise('It grows 2.5 cm.')).toBe('it grows 2.5 cm');
    expect(wordCount('one two three')).toBe(3);
    expect(normalise('CO₂')).toBe('co2');
  });
});

describe('marking: negation and word forms', () => {
  const transport = {
    id: 'neg',
    type: 'short',
    marks: 1,
    points: [{ id: 'p1', text: 'Water moves into the cell', marks: 1, accept: ['move into the cell', 'water enters the cell'] }],
  };

  test('a negated exact phrase earns no mark', () => {
    const r = markQuestion(transport, 'Water does not move into the cell.');
    expect(r.awarded).toBe(0);
    expect(r.points[0].hit).toBe(false);
  });

  test('a third-person verb matches its base form', () => {
    const r = markQuestion(transport, 'Water moves into the cell.');
    expect(r.awarded).toBe(1);
  });

  test('accented and unaccented language answers are equivalent', () => {
    expect(normalise('École française')).toBe('ecole francaise');
    expect(markQuestion({ id: 'fr', type: 'gap', accepts: ['sœurs'], marks: 1 }, 'soeurs').correct).toBe(true);
    expect(markQuestion({ id: 'de', type: 'gap', accepts: ['Straße'], marks: 1 }, 'strasse').correct).toBe(true);
  });
});
