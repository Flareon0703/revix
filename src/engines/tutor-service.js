/**
 * Tutor routing service.
 *
 * Decides whether a tutor turn stays local or goes to Gemini, and handles the
 * fallback. Policy-sensitive turns always stay local:
 *   - quizzes, hints and command-word help
 *   - anything asked while a question is active, so Gemini never sees it
 *   - outline topics and empty key configuration
 */

import { tutorReply } from './tutor.js';
import { geminiConfigured, geminiTutorReply } from './gemini.js';

export function planTutorReply({
  message = '', topic = null, activeQuestion = null, recommendations = [], apiKey,
} = {}) {
  const local = tutorReply({ message, topic, activeQuestion, recommendations });
  const useGemini = geminiConfigured(apiKey)
    && !local.localOnly
    && !activeQuestion
    && Boolean(topic?.sections?.length);
  return { local, useGemini };
}

export async function resolveTutorReply({
  message = '', topic = null, activeQuestion = null, recommendations = [], apiKey, fetchImpl, plan,
} = {}) {
  const chosen = plan ?? planTutorReply({ message, topic, activeQuestion, recommendations, apiKey });
  if (!chosen.useGemini) return { ...chosen.local, provider: 'local' };

  try {
    const reply = await geminiTutorReply({ message, topic, activeQuestion, apiKey, fetchImpl });
    return { ...reply, provider: 'gemini' };
  } catch (error) {
    return {
      ...chosen.local,
      cite: 'Gemini unavailable · the built-in tutor answered instead',
      provider: 'local-fallback',
      error: error?.message ?? 'Gemini failed',
    };
  }
}
