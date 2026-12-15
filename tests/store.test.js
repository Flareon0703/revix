import { beforeEach, describe, expect, test } from 'bun:test';

function memoryStorage() {
  const data = new Map();
  return {
    getItem(key) { return data.has(key) ? data.get(key) : null; },
    setItem(key, value) { data.set(key, String(value)); },
    removeItem(key) { data.delete(key); },
    clear() { data.clear(); },
  };
}

globalThis.localStorage = memoryStorage();

const store = await import('../src/store.js');

describe('profile settings storage', () => {
  beforeEach(() => {
    localStorage.clear();
    store.initStore();
  });

  test('createProfile stores year and per-subject exam boards', () => {
    const profile = store.createProfile({
      name: 'Test Learner',
      year: 11,
      subjects: ['maths', 'biology'],
      examBoards: { maths: 'aqa', biology: 'ocr' },
    });
    expect(profile.year).toBe(11);
    expect(profile.examBoards).toEqual({ maths: 'aqa', biology: 'ocr' });
    expect(store.activeProfile().examBoards.maths).toBe('aqa');
  });

  test('importData restores profile year, subjects and exam boards', () => {
    store.createProfile({
      name: 'Test Learner',
      year: 11,
      subjects: ['maths', 'biology'],
      examBoards: { maths: 'aqa' },
    });
    const backup = store.exportData();
    store.updateProfile({ year: 10, subjects: ['english'], examBoards: { english: 'ocr' } });

    const result = store.importData(backup, { replace: false });
    expect(result.ok).toBe(true);
    expect(store.activeProfile().year).toBe(11);
    expect(store.activeProfile().subjects).toEqual(['maths', 'biology']);
    expect(store.activeProfile().examBoards).toEqual({ maths: 'aqa' });
  });

  test('importData ignores unknown subjects in a backup profile', () => {
    store.createProfile({ name: 'Test Learner', year: 10, subjects: ['maths'], examBoards: { maths: 'aqa' } });
    const backup = JSON.parse(store.exportData());
    backup.profile.subjects = ['maths', 'invented-subject'];
    backup.profile.examBoards = { maths: 'aqa', 'invented-subject': 'ocr' };
    store.importData(JSON.stringify(backup), { replace: false });
    expect(store.activeProfile().subjects).toEqual(['maths']);
    expect(store.activeProfile().examBoards).toEqual({ maths: 'aqa' });
  });
});
