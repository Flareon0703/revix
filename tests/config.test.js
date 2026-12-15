import { describe, expect, test } from 'bun:test';
import * as config from '../src/config.js';

describe('configuration', () => {
  test('does not contain a Gemini API key', () => {
    expect('GEMINI_API_KEY' in config).toBe(false);
  });

  test('sets the current Gemini model', () => {
    expect(config.GEMINI_MODEL).toBe('gemini-3.5-flash-lite');
  });
});
