# REVIX

**Learn it. Understand it. Master it.**

REVIX is a GCSE learning and revision platform for Year 10 and Year 11. It teaches a topic, checks understanding, marks GCSE-style answers by meaning, and schedules later reviews.

## What is in the app

- **25 school subjects** from the uploaded Key Stage 4 curriculum document.
- **50 full topics** across all 25 subjects. The REVIX core library has full lessons for every subject in the school offer.
- **A GCSE topic map** with 212 outline topics across all 25 subjects, split by Year 10 and Year 11. Each entry has a summary and three objectives.
- **Interactive lessons** with worked examples, diagrams, key terms, common mistakes, inline checks and saved progress.
- **Skills Checks** with mark-scheme feedback, not just a percentage.
- **GCSE-style exam practice** with command words, mark allocations and model answers.
- **Meaning-based marking** that accepts different wording, partial answers, accented or unaccented language answers and equivalent algebra.
- **Mastery** based on four kinds of evidence: lesson, Skills Check, exam practice and a later recall.
- **Spaced repetition** with flashcards and confidence ratings.
- **Revision modes**: quick-fire recall, mixed revision, mistake review and last-minute revision.
- **XP, levels, streaks, daily missions, weekly challenges and achievements.**
- **A built-in tutor** that answers from lesson content, gives hints and refuses to hand over answers. It can optionally connect to Google Gemini with a key the learner saves in the browser.
- **Local profiles** with export and import. No REVIX server, no tracking, no ads.
- **Year and exam board settings** in Settings and during first start. Each learner can set their year and an exam board for every subject they study.

## Curriculum source

The uploaded document `Key Stage 4 - Years 10 and 11.pdf` lists the 25 subjects that the school offers in Years 10 and 11. It does not include topics, objectives or exam boards. REVIX stores all 25 subjects as the school source. The **REVIX core library** adds separate GCSE-aligned topics for every subject and is labelled as REVIX content in the interface, so it is not mistaken for the school's own scheme of work.

A separate **REVIX topic map** adds 212 broad GCSE topic outlines, split across Year 10 and Year 11 for every subject. Topic map entries have a summary and objectives. They are outlines, not full lessons, and they do not claim to be the school's scheme of work. Content, set texts and case studies vary by exam board and school, so always check the board's specification. The curriculum screen shows full lessons, topic map entries and imported topics separately.

The curriculum screen can import a CSV outline with these columns:

```csv
subject,year,title,summary,objectives
Mathematics,10,Surds,Simplify and calculate with surds,Use surd rules; Rationalise denominators
```

Imported topics are labelled as school curriculum outlines. They do not pretend to have lessons.

## Year and exam boards

Learners can change their year in **Settings → Study year**. Changing year keeps progress and shows that year's topics first in each subject.

Learners can set an exam board for each of their subjects during first start or in **Settings → Exam boards**. The setting is stored on the profile as `examBoards[subjectId]`. It records the board the learner studies. It does not change the lesson content. REVIX topic maps are broad GCSE areas and do not claim to be board-specific specifications. History periods, English set texts, religious studies options and geography case studies vary by board and school; check the board's specification for the exact topic list.

## Connect Google Gemini (optional)

REVIX works without a key. The built-in tutor answers from the lesson content.

To use Gemini:

1. Open the app.
2. On first start, use the optional **Connect AI tutor** step. Or open **Settings → AI tutor**.
3. Open [Google AI Studio](https://aistudio.google.com/apikey) and sign in.
4. Select **Create API key** and copy the key.
5. Paste the key in the app, select **Save key**, then select **Test key**.

The key is stored in this browser only, as plain text in the browser's local storage. It is not encrypted. It is not in the source code, the repository or a progress export. The model is set in `src/config.js` with `GEMINI_MODEL`. The default is `gemini-3.5-flash-lite`.

When a key is saved, general tutor questions go to Gemini with the open lesson as context when no question is active. Hints, quizzes and all help with an active question stay local. If Gemini fails, the built-in tutor answers instead. Remove the key in Settings to return to the built-in tutor.

**Security:** the key is visible to anyone who can use this browser profile. It is shared by all learner profiles in this browser. Use a restricted key with a low quota. Do not use a key from another project. Do not add a key on a shared computer. To revoke a key, delete it in Google AI Studio.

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

The suite covers marking, mastery, spaced repetition, progress, curriculum integrity, recommendations, tutor grounding, Gemini request construction, browser key storage and the tutor routing/fallback path.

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

If a Gemini key is saved in the browser, general tutor questions and the open lesson context are sent to Google Gemini. Work on an active question, hints and quizzes stay local. Remove the key in Settings to return to the built-in local tutor. The key is not included in progress exports.
