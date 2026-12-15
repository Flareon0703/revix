import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import {
  readGeminiKey, saveGeminiKey, clearGeminiKey, maskGeminiKey, looksLikeGeminiKey, geminiKeyStatus,
} from '../src/engines/api-key.js';

const originalStorage = globalThis.localStorage;

function installStorage() {
  const map = new Map();
  const fake = {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => { map.set(key, String(value)); },
    removeItem: (key) => { map.delete(key); },
    clear: () => { map.clear(); },
  };
  Object.defineProperty(globalThis, 'localStorage', { value: fake, configurable: true, writable: true });
  return map;
}

describe('Gemini key storage', () => {
  beforeEach(() => {
    installStorage();
  });

  afterEach(() => {
    Object.defineProperty(globalThis, 'localStorage', { value: originalStorage, configurable: true, writable: true });
  });

  test('starts empty and saves a trimmed key', () => {
    expect(readGeminiKey()).toBe('');
    expect(saveGeminiKey('  test-key  ')).toBe(true);
    expect(readGeminiKey()).toBe('test-key');
  });

  test('does not save an empty key', () => {
    expect(saveGeminiKey('   ')).toBe(false);
    expect(readGeminiKey()).toBe('');
  });

  test('clears the saved key', () => {
    saveGeminiKey('test-key');
    clearGeminiKey();
    expect(readGeminiKey()).toBe('');
  });

  test('masks a key for display', () => {
    expect(maskGeminiKey('AIza1234567890abcdef')).toBe('AIza…cdef');
    expect(maskGeminiKey('short')).toBe('••••');
    expect(maskGeminiKey('')).toBe('');
  });

  test('reports saved, active and masked status', () => {
    expect(geminiKeyStatus('')).toEqual({ hasKey: false, active: false, masked: '' });
    expect(geminiKeyStatus('YOUR_KEY_HERE')).toEqual({ hasKey: true, active: false, masked: 'YOUR…HERE' });
    const status = geminiKeyStatus('AIzaSyA1234567890abcdefghijklmnopqrstuv');
    expect(status.hasKey).toBe(true);
    expect(status.active).toBe(true);
    expect(status.masked).toContain('…');
  });

  test('recognises the usual Google AI Studio key shape', () => {
    expect(looksLikeGeminiKey('AIzaSyA1234567890abcdefghijklmnopqrstuv')).toBe(true);
    expect(looksLikeGeminiKey('test-key')).toBe(false);
    expect(looksLikeGeminiKey('YOUR_KEY_HERE')).toBe(false);
  });

  test('returns false when the browser blocks storage', () => {
    Object.defineProperty(globalThis, 'localStorage', {
      get() { throw new Error('blocked'); },
      configurable: true,
    });
    expect(readGeminiKey()).toBe('');
    expect(saveGeminiKey('test-key')).toBe(false);
  });
});
