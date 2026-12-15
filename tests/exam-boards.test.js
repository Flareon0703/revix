import { describe, expect, test } from 'bun:test';
import { EXAM_BOARDS, examBoardName, examBoardShort } from '../data/exam-boards.js';

describe('exam boards', () => {
  test('board ids are unique and named', () => {
    expect(new Set(EXAM_BOARDS.map((b) => b.id)).size).toBe(EXAM_BOARDS.length);
    for (const board of EXAM_BOARDS) {
      expect(board.name.length).toBeGreaterThan(1);
      expect(board.short.length).toBeGreaterThan(1);
    }
  });

  test('unknown boards fall back to not set', () => {
    expect(examBoardName('aqa')).toBe('AQA');
    expect(examBoardName('missing')).toBe('Not set');
    expect(examBoardShort('missing')).toBe('Not set');
  });
});
