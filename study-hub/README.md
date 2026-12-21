# Study Hub

A free, Quizlet-style study site for Mr. Avila's classes: classes with join codes, flashcards, Learn, Match, Test (2-of-2 quick check or full test) and the yellow TEST PREP certificate. Student pages in English, Spanish and Vietnamese with read-aloud.

## Two versions

| | Where | Who it's for | Saves to |
|---|---|---|---|
| **Demo** | https://avilaja-schs.github.io/study-hub/ | Trying it out, showing other teachers | This browser only (sample data) |
| **Real class version** | Your Google Apps Script web app link | Students (sign in with school Google) | Your Google Sheet |

The demo cannot sign students in or save their progress for the teacher. For class use, set up the real version below.

## Set up the real version (about 10 minutes)
1. Go to sheets.new and name the Sheet "Study Hub".
2. Click **Extensions → Apps Script**.
3. Delete everything in `Code.gs`. Paste in all of `src/Code.gs`.
4. Click **+** next to Files → **HTML**, name it `Index`. Delete what's there and paste in all of `src/Index.html`. Click Save.
5. Click **Deploy → New deployment** → gear → **Web app**. **Execute as: Me**. **Who has access: Anyone within** your district. Click **Deploy**, then **Authorize**.
6. Open the web app link. The bottom of the page should say "version 1 … match ✓".

## Updating later
Paste BOTH files again → Save → **Deploy → Manage deployments** → pencil (Edit) → **Version: New version** → Deploy. The footer should show the new version and "match ✓".

## Files in src/
- `Code.gs`, `Index.html`: the real app (paste these into Apps Script).
- `mock-gas.js`, `demo-seed.js`, `build.py`, `test.js`: for the demo and testing only.
