/**
 * Common GCSE and vocational exam boards.
 *
 * The school upload does not list exam boards. These are labels the learner can
 * choose for each subject. They do not change the lesson content or claim to be
 * the school's own board choices.
 */

export const EXAM_BOARDS = [
  { id: 'aqa', name: 'AQA', short: 'AQA' },
  { id: 'edexcel', name: 'Edexcel (Pearson)', short: 'Edexcel' },
  { id: 'ocr', name: 'OCR', short: 'OCR' },
  { id: 'wjec', name: 'WJEC / Eduqas', short: 'WJEC' },
  { id: 'ccea', name: 'CCEA', short: 'CCEA' },
  { id: 'btec', name: 'Pearson BTEC', short: 'BTEC' },
  { id: 'cambridge-national', name: 'OCR Cambridge National', short: 'Cambridge National' },
  { id: 'other', name: 'Other or not sure', short: 'Not sure' },
];

const BOARD_BY_ID = new Map(EXAM_BOARDS.map((board) => [board.id, board]));

export function examBoardName(id) {
  return BOARD_BY_ID.get(id)?.name ?? 'Not set';
}

export function examBoardShort(id) {
  return BOARD_BY_ID.get(id)?.short ?? 'Not set';
}
