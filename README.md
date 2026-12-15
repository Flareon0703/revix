# REVIX

**Learn it. Understand it. Master it.**

REVIX is a GCSE learning and revision platform for Year 10 and Year 11. It teaches a topic, checks understanding, marks GCSE-style answers by meaning, and schedules later reviews.

## What is in the app

- **25 school subjects** from the uploaded Key Stage 4 curriculum document.
- **50 full topics** across all 25 subjects. The REVIX core library now has lessons for every subject in the school offer.
- **Interactive lessons** with worked examples, diagrams, key terms, common mistakes, inline checks and saved progress.
- **Skills Checks** with mark-scheme feedback, not just a percentage.
- **GCSE-style exam practice** with command words, mark allocations and model answers.
- **Meaning-based marking** that accepts different wording, partial answers, accented or unaccented language answers and equivalent algebra.
- **Mastery** based on four kinds of evidence: lesson, Skills Check, exam practice and a later recall.
- **Spaced repetition** with flashcards and confidence ratings.
- **Revision modes**: quick-fire recall, mixed revision, mistake review and last-minute revision.
- **XP, levels, streaks, daily missions, weekly challenges and achievements.**
- **A built-in tutor** that answers from lesson content, gives hints and refuses to hand over answers. It can optionally connect to Google Gemini.
- **Local profiles** with export and import. No REVIX server, no tracking, no ads.

## Curriculum source

The uploaded document `Key Stage 4 - Years 10 and 11.pdf` lists the 25 subjects that the school offers in Years 10 and 11. It does not include topics, objectives or exam boards. REVIX stores all 25 subjects as the school source. The **REVIX core library** adds separate GCSE-aligned topics for every subject and is labelled as REVIX content in the interface, so it is not mistaken for the school's own scheme of work.

The curriculum screen can import a CSV outline with these columns:

```csv
subject,year,title,summary,objectives
Mathematics,10,Surds,Simplify and calculate with surds,Use surd rules; Rationalise denominators
```

Imported topics are labelled as school curriculum outlines. They do not pretend to have lessons.

## Add a Google Gemini API key

Open `src/config.js` and paste your key between the quotes:

```js
export const GEMINI_API_KEY = 'YOUR_KEY_HERE';
export const GEMINI_MODEL = 'gemini-2.5-flash';
```

Get a key from [Google AI Studio](https://aistudio.google.com/apikey).

When the key is set, the tutor sends general questions to Gemini with the open lesson as context when no question is active. Hints, quizzes and all help with an active question stay local. If Gemini fails, the built-in tutor answers instead. When the key is empty or still a placeholder such as `YOUR_KEY_HERE`, the built-in tutor is used and no tutor data leaves the device.

**Security:** a key in `src/config.js` is served to every visitor and is visible in the public repository. Use a restricted key. In Google Cloud, limit it to the Generative Language API and, where possible, to your website address. Use a low quota and do not reuse a key from another project.

## Run locally

```bash
cd revix
bun run dev
```

Open `http://127.0.0.1:8123`.

## Tests

```bash
cd revix
bun test
```

The suite covers marking, mastery, spaced repetition, progress, curriculum integrity, recommendations, tutor grounding, Gemini request construction and the tutor routing/fallback path.

## Deploy to GitHub Pages

The app has no build step and uses relative paths.

1. Create a new empty repository on GitHub.
2. From this folder:

```bash
git init
git add .
git commit -m "Build REVIX GCSE learning platform"
git branch -M main
git remote add origin https://github.com/<user>/<repo>.git
git push -u origin main
```

3. In the repository: **Settings → Pages → Build and deployment → Deploy from a branch → main → / (root)**.
4. Open `https://<user>.github.io/<repo>/`.

## Privacy

All profiles and progress stay in the browser's `localStorage` on the device. REVIX sends no learning data to a REVIX server. Export a JSON backup from Settings to move progress to another device. Clearing browser data removes local progress, so keep a backup.

If `GEMINI_API_KEY` is set in `src/config.js`, general tutor questions and the open lesson context are sent to Google Gemini. Work on an active question, hints and quizzes stay local. Remove the key to return to the built-in local tutor.
