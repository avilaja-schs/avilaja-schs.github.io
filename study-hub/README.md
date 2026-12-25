# Study Hub

A free, Quizlet-style study site for Mr. Avila's classes: classes with join codes, flashcards, Learn, Match, Test (2-of-2 quick check or full test) and the yellow TEST PREP certificate. Student pages in English, Spanish and Vietnamese with read-aloud.

Version 2 adds: folders for sets, quiz cards (tick the cards that are on the quiz), open/close dates per class, a report day (saves a progress snapshot tab), and a button to close Study Hub for 36 hours.

Version 3: one class per course (e.g. Marine Biology, Biology). Students pick their period when they join and can change it; the progress table has a Period column and filter.

## Two versions

| | Where | Who it's for | Saves to |
|---|---|---|---|
| **Demo** | https://avilaja-schs.github.io/study-hub/ | Trying it out, showing other teachers | This browser only (sample data) |
| **Real class version** | Your Google Apps Script web app link | Students (sign in with school Google) | Your Google Sheet |

The demo cannot sign students in or save their progress for the teacher. For class use, set up the real version below.

Version 4: **Live game** (team race like Quizlet Live). Class page → 🎮 Start live game → pick the set and the period that's playing → students tap 🎮 Join live game → Make teams → Start. Each phone shows different answer choices, so teammates must talk. First team to the goal wins; results go to the "Live" tab of the Sheet. In the demo, click "🤖 Add practice students" to watch a game.

Version 5: in the live game lobby, **🙋 Students pick teams** lets students tap a team on their Chromebook (up to the team size; full teams are greyed out). Anyone who doesn't pick is placed on a team with room when you click Start.

Version 6: live game mode **🤝 Wheel of Altruism** (the class wins or loses together). Default rules: 3 teams must reach the goal (12) and every team needs at least 5; each miss sends that team back to 0 and counts for the whole class; the 4th miss ends the game for everyone; teams that reach the goal stop and watch. All numbers can be changed in the game setup.

Version 7:
- **📌 Missed cards:** every miss (Learn, Test, Quick check, TEST PREP, live games) is remembered; students can study just those cards, and the class page shows the **🎯 Hardest cards** for each period.
- **🌐 Spanish / Vietnamese definitions** (optional, per card, written by the teacher): students who choose Español or Tiếng Việt see them under the English definition, with read-aloud.
- **⧉ Duplicate** a set (cards, pictures, quiz ticks, translations, folder).
- **Live game participation:** right/wrong per student on the projector and in the "Live players" tab.
- **A− / A+** text size buttons (remembered on each device).

Version 8: the ⏸ 36-hour close button is now on each class (dashboard row and class page). Tick more classes in the pop-up to close several at once; ▶ Open now on the row opens it again.

Version 9: in the set editor, tap **📁 folder buttons** (a set can be in several folders, e.g. Marine Biology + QL; **+ New folder** makes one on the spot) and **🏫 class buttons** (Marine Biology, Biology) to give the set to a class. Teacher lists are A to Z by name (no period grouping; students still pick a period). The live game lobby shows only the newest 12 names plus "Show all".

Version 10: **left-side list** of your classes (tap to open; **Hide** tidies your own list, students still see the class) and folders (tap to see only that folder's sets). **📥 Bulk import**: bring in many sets at once from a .json file or pasted text (`### Set title | Folder` + one `term<Tab>definition` per line), with folders and classes set for each.

Version 11: **drag a set** onto another folder (on the Study sets tab or the left side), or use **📁 Move**. In the set editor, **drag cards** by their ⠿ handle, use **⤒ top / ↑ / ↓ / ⤓ bottom**, and click **+** between cards to add one there.

## Set up the real version (about 10 minutes)
1. Go to sheets.new and name the Sheet "Study Hub".
2. Click **Extensions → Apps Script**.
3. Delete everything in `Code.gs`. Paste in all of `src/Code.gs`.
4. Click **+** next to Files → **HTML**, name it `Index`. Delete what's there and paste in all of `src/Index.html`. Click Save.
5. Click **Deploy → New deployment** → gear → **Web app**. **Execute as: Me**. **Who has access: Anyone within** your district. Click **Deploy**, then **Authorize**.
6. Open the web app link. The bottom of the page should say "version 11 … match ✓".
7. In Apps Script, click ⚙️ **Project Settings** and check the **Time zone** is "(GMT-08:00) Pacific Time - Los Angeles". Open and close dates use this time zone.
8. Optional: on the dashboard's Classes tab, click **Turn on** under "Automatic report snapshots" (Google asks you to allow it once).

## Live game: try it small first
The live game runs on Google Apps Script, which allows about 30 requests at the same time. Phones check in every 2.5 seconds, which should be fine for one class (about 35 students), but try it first with a few students. If phones say "Not saved yet" a lot, use bigger teams (fewer phones answer at once).

## Updating later
Paste BOTH files again → Save → **Deploy → Manage deployments** → pencil (Edit) → **Version: New version** → Deploy. The footer should show the new version and "match ✓".

## Files in src/
- `Code.gs`, `Index.html`: the real app (paste these into Apps Script).
- `mock-gas.js`, `demo-seed.js`, `build.py`, `test.js`: for the demo and testing only.
