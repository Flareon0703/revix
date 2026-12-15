/**
 * Gemini API key storage.
 *
 * The learner enters the key in the app. It stays in this browser only and is
 * never part of the source code, the repository or a progress export.
 */

import { geminiConfigured } from './gemini.js';

const STORAGE_KEY = 'revix.gemini.key.v1';

function storage() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

export function readGeminiKey() {
  try {
    return String(storage()?.getItem(STORAGE_KEY) ?? '').trim();
  } catch {
    return '';
  }
}

export function saveGeminiKey(key) {
  const value = String(key ?? '').trim();
  if (!value) return false;
  try {
    const target = storage();
    if (!target) return false;
    target.setItem(STORAGE_KEY, value);
    return target.getItem(STORAGE_KEY) === value;
  } catch {
    return false;
  }
}

export function clearGeminiKey() {
  try {
    storage()?.removeItem(STORAGE_KEY);
  } catch {
    /* storage can be blocked; the key is then already unavailable */
  }
}

export function maskGeminiKey(key) {
  const value = String(key ?? '').trim();
  if (!value) return '';
  if (value.length <= 8) return '••••';
  return `${value.slice(0, 4)}…${value.slice(-4)}`;
}

export function looksLikeGeminiKey(key) {
  return /^AIza[0-9A-Za-z_-]{30,}$/.test(String(key ?? '').trim());
}

export function geminiKeyStatus(key = readGeminiKey()) {
  const value = String(key ?? '').trim();
  return {
    hasKey: Boolean(value),
    active: geminiConfigured(value),
    masked: maskGeminiKey(value),
  };
}
