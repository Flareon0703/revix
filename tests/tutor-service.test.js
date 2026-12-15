import { describe, expect, test } from 'bun:test';
import { planTutorReply, resolveTutorReply } from '../src/engines/tutor-service.js';
import { LIBRARY_TOPICS } from '../src/curriculum.js';

const photosynthesis = LIBRARY_TOPICS.find((t) => t.id === 'bio-photosynthesis');
const question = photosynthesis.skillsCheck[0];

const okFetch = async () => ({
  ok: true,
  status: 200,
  json: async () => ({ candidates: [{ content: { parts: [{ text: 'Gemini explains the limiting factors.' }] } }] }),
});

const failFetch = async () => ({
  ok: false,
  status: 503,
  json: async () => ({ error: { message: 'Service unavailable' } }),
});

describe('tutor routing service', () => {
  test('uses Gemini for a general question when a valid key is configured', async () => {
    const reply = await resolveTutorReply({
      message: 'Explain limiting factors',
      topic: photosynthesis,
      apiKey: 'test-key',
      fetchImpl: okFetch,
    });
    expect(reply.provider).toBe('gemini');
    expect(reply.text).toContain('Gemini explains');
    expect(reply.cite).toContain('Google Gemini');
  });

  test('keeps quizzes and hints local even when Gemini is configured', async () => {
    const quizPlan = planTutorReply({ message: 'quiz me', topic: photosynthesis, apiKey: 'test-key' });
    expect(quizPlan.useGemini).toBe(false);
    const quizReply = await resolveTutorReply({
      message: 'quiz me', topic: photosynthesis, apiKey: 'test-key', fetchImpl: okFetch,
    });
    expect(quizReply.provider).toBe('local');
    expect(quizReply.quiz).toBeTruthy();

    const hintReply = await resolveTutorReply({
      message: 'give me a hint', topic: photosynthesis, activeQuestion: question, apiKey: 'test-key', fetchImpl: okFetch,
    });
    expect(hintReply.provider).toBe('local');
    expect(hintReply.text.toLowerCase()).toContain('hint');
  });

  test('never sends an active-question turn to Gemini', async () => {
    const plan = planTutorReply({
      message: 'solve it for me', topic: photosynthesis, activeQuestion: question, apiKey: 'test-key',
    });
    expect(plan.useGemini).toBe(false);
    const reply = await resolveTutorReply({
      message: 'solve it for me', topic: photosynthesis, activeQuestion: question, apiKey: 'test-key', fetchImpl: okFetch,
    });
    expect(reply.provider).toBe('local');
    expect(reply.text).toContain('will not give you the answer');
  });

  test('uses the local tutor when the key is empty or a placeholder', async () => {
    for (const apiKey of ['', 'YOUR_KEY_HERE']) {
      const reply = await resolveTutorReply({
        message: 'Explain limiting factors', topic: photosynthesis, apiKey, fetchImpl: okFetch,
      });
      expect(reply.provider).toBe('local');
      expect(reply.text).not.toContain('Gemini explains');
    }
  });

  test('falls back to the local tutor when Gemini fails', async () => {
    const reply = await resolveTutorReply({
      message: 'Explain limiting factors',
      topic: photosynthesis,
      apiKey: 'test-key',
      fetchImpl: failFetch,
    });
    expect(reply.provider).toBe('local-fallback');
    expect(reply.text.toLowerCase()).toContain('limiting factor');
    expect(reply.cite).toContain('Gemini unavailable');
  });
});
