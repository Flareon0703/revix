/**
 * REVIX configuration.
 *
 * Google Gemini API key (optional)
 * --------------------------------
 * 1. Get a key from Google AI Studio: https://aistudio.google.com/apikey
 * 2. Paste it between the quotes below.
 * 3. Keep the key restricted in Google Cloud: limit it to the Generative
 *    Language API and, where possible, to your website address.
 *
 * SECURITY WARNING
 * This file is served to every visitor of the site. Anyone can read a key
 * that is hardcoded here, including in the public GitHub repository. Use a
 * restricted key with a low quota. Do not reuse a key from another project.
 *
 * If the key is empty, REVIX uses its built-in tutor, which needs no network.
 */

export const GEMINI_API_KEY = '';

/** Gemini model used for tutor replies. */
export const GEMINI_MODEL = 'gemini-2.5-flash';
