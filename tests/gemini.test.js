import { describe, expect, test } from 'bun:test';
import {
  geminiConfigured, geminiTutorReply, buildLessonContext, buildGeminiRequest, verifyGeminiKey,
} from '../src/engines/gemini.js';
import { LIBRARY_TOPICS } from '../src/curriculum.js';

const photosynthesis = LIBRARY_TOPICS.find((t) => t.id === 'bio-photosynthesis');

describe('Gemini tutor connection', () => {
  test('reports whether a key is set', () => {
    expect(geminiConfigured('')).toBe(false);
    expect(geminiConfigured('   ')).toBe(false);
    expect(geminiConfigured('YOUR_KEY_HERE')).toBe(false);
    expect(geminiConfigured('YOUR_GEMINI_API_KEY')).toBe(false);
    expect(geminiConfigured('test-key')).toBe(true);
  });

  test('builds lesson context from the open topic only', () => {
    const context = buildLessonContext(photosynthesis);
    expect(context).toContain('Photosynthesis');
    expect(context).toContain('Chlorophyll');
    expect(context).not.toContain('Pythagoras');
  });

  test('sends the key in a header and grounds the system instruction', () => {
    const { url, init } = buildGeminiRequest({
      message: 'Explain limiting factors',
      topic: photosynthesis,
      apiKey: 'test-key',
      model: 'gemini-3.5-flash-lite',
    });
    expect(url).toContain('/models/gemini-3.5-flash-lite:generateContent');
    expect(init.headers['x-goog-api-key']).toBe('test-key');
    expect(url).not.toContain('test-key');
    const body = JSON.parse(init.body);
    expect(body.systemInstruction.parts[0].text).toContain('Photosynthesis');
    expect(body.systemInstruction.parts[0].text).toContain('Answer only from the lesson context');
    expect(body.contents[0].parts[0].text).toBe('Explain limiting factors');
  });

  test('marks a successful reply and cites Gemini', async () => {
    let captured = null;
    const fetchMock = async (url, init) => {
      captured = { url, init };
      return {
        ok: true,
        status: 200,
        json: async () => ({ candidates: [{ content: { parts: [{ text: 'Light intensity is a limiting factor.' }] } }] }),
      };
    };
    const reply = await geminiTutorReply({
      message: 'What limits photosynthesis?',
      topic: photosynthesis,
      apiKey: 'test-key',
      fetchImpl: fetchMock,
    });
    expect(reply.text).toBe('Light intensity is a limiting factor.');
    expect(reply.cite).toContain('Google Gemini');
    expect(JSON.parse(captured.init.body).contents[0].parts[0].text).toBe('What limits photosynthesis?');
  });

  test('verifies a key with a small request', async () => {
    let captured = null;
    const fetchMock = async (url, init) => {
      captured = { url, init };
      return {
        ok: true,
        status: 200,
        json: async () => ({ candidates: [{ content: { parts: [{ text: 'OK' }] } }] }),
      };
    };
    const result = await verifyGeminiKey({ apiKey: 'test-key', fetchImpl: fetchMock });
    expect(result.ok).toBe(true);
    expect(captured.url).toContain('/models/gemini-3.5-flash-lite:generateContent');
    expect(captured.init.headers['x-goog-api-key']).toBe('test-key');
    const body = JSON.parse(captured.init.body);
    expect(body.contents[0].parts[0].text).toContain('OK');
    expect(body.generationConfig.thinkingConfig).toBeUndefined();
    expect(body.generationConfig.temperature).toBeUndefined();
    expect(body.generationConfig.maxOutputTokens).toBeGreaterThanOrEqual(64);
  });

  test('rejects a missing or invalid key during verification', async () => {
    await expect(verifyGeminiKey({ apiKey: '' })).rejects.toThrow('Enter a Gemini API key');
    const failing = async () => ({
      ok: false,
      status: 400,
      json: async () => ({ error: { message: 'API key not valid' } }),
    });
    await expect(verifyGeminiKey({ apiKey: 'bad-key', fetchImpl: failing })).rejects.toThrow('HTTP 400');
  });

  test('does not give away an active question in the system prompt', () => {
    const question = photosynthesis.skillsCheck[0];
    const { init } = buildGeminiRequest({
      message: 'help',
      topic: photosynthesis,
      activeQuestion: question,
      apiKey: 'test-key',
    });
    const system = JSON.parse(init.body).systemInstruction.parts[0].text;
    expect(system).toContain('Do NOT give the final answer');
    if (question.model) expect(system).not.toContain(question.model);
  });

  test('throws a clear error when the key is missing or the request fails', async () => {
    await expect(geminiTutorReply({ message: 'hi', topic: photosynthesis, apiKey: '' }))
      .rejects.toThrow('not set');
    await expect(geminiTutorReply({ message: 'hi', topic: photosynthesis, apiKey: 'YOUR_KEY_HERE' }))
      .rejects.toThrow('not set');
    const failing = async () => ({
      ok: false,
      status: 403,
      json: async () => ({ error: { message: 'API key not valid' } }),
    });
    await expect(geminiTutorReply({
      message: 'hi', topic: photosynthesis, apiKey: 'bad-key', fetchImpl: failing,
    })).rejects.toThrow('HTTP 403');
  });
});
