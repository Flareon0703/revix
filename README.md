# REVIX

**Learn it. Understand it. Master it.**

REVIX is a GCSE learning and revision platform for Year 10 and Year 11. It teaches a topic, checks understanding, marks GCSE-style answers by meaning, and schedules later reviews.

## What is in the app

- **25 school subjects** from the uploaded Key Stage 4 curriculum document.
- **14 full topics** across 7 subjects: Mathematics, Biology, Chemistry, Physics, English, Geography and Computer Science.
- **Interactive lessons** with worked examples, diagrams, key terms, common mistakes, inline checks and saved progress.
- **Skills Checks** with mark-scheme feedback, not just a percentage.
- **GCSE-style exam practice** with command words, mark allocations and model answers.
- **Meaning-based marking** that accepts different wording, partial answers and equivalent algebra.
- **Mastery** based on four kinds of evidence: lesson, Skills Check, exam practice and a later recall.
- **Spaced repetition** with flashcards and confidence ratings.
- **Revision modes**: quick-fire recall, mixed revision, mistake review and last-minute revision.
- **XP, levels, streaks, daily missions, weekly challenges and achievements.**
- **A built-in tutor** that answers from lesson content, gives hints and refuses to hand over answers.
- **Local profiles** with export and import. No server, no tracking, no ads.

## Curriculum source

The uploaded document `Key Stage 4 - Years 10 and 11.pdf` lists the 25 subjects that the school offers in Years 10 and 11. It does not include topics, objectives or exam boards. REVIX stores all 25 subjects as the school source and marks the 7 subjects with full lessons as the **REVIX core library**. The app states this difference in the interface.

The curriculum screen can import a CSV outline with these columns:

```csv
subject,year,title,summary,objectives
Mathematics,10,Surds,Simplify and calculate with surds,Use surd rules; Rationalise denominators
```

Imported topics are labelled as school curriculum outlines. They do not pretend to have lessons.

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

The suite covers marking, mastery, spaced repetition, progress, curriculum integrity, recommendations and tutor grounding.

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

All profiles and progress stay in the browser's `localStorage` on the device. REVIX sends no learning data to a server. Export a JSON backup from Settings to move progress to another device. Clearing browser data removes local progress, so keep a backup.
