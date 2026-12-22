# Classroom Screen

A ClassroomScreen-style projector board for Mr. Avila's classes, in the same "Twilight" colors as Class Picker. A Home page holds your folders and screen decks (each deck has several screens, with picture previews), plus templates to start from (Lab day, Warm-up, Quiet work, Finals). Every screen has a 🏠 Home button, and the ‹ 2 / 3 › arrows move through the deck. It also has a pen that draws over the whole screen, and widgets you can drag and resize: text, picture, timer (same clock and alarm as Class Picker), stopwatch, clock, date, work symbols, QR code, poll, and lab groups from Class Picker.

## Two versions

| | Where | Who it's for | Saves to |
|---|---|---|---|
| **Preview** | https://avilaja-schs.github.io/classroom-screen/ | Trying it out, showing other teachers | Nothing (made-up names, resets when the tab closes) |
| **Real class version** | Your Class Picker web app link + `?page=screen` | The teacher, on the projector | Your Class Picker Google Sheet |

## Set up the real version (adds to your Class Picker Sheet)
1. Open the Class Picker Google Sheet. Click **Extensions → Apps Script**.
2. Click `Code.gs`. Delete everything and paste in all of `src/Code.gs`.
3. Click **+** next to Files → **HTML**, name it `Screen`. Paste in all of `src/Screen.html`.
4. Do the same for `ScreenSync` (`src/ScreenSync.html`) and `Vote` (`src/Vote.html`). Click **Save**.
5. Click **Deploy → Manage deployments** → pencil (Edit) → **Version: New version** → **Deploy**. Keep **Who has access: Only myself**.
6. Open your web app link with `?page=screen` at the end. The bottom left of the Home page should say "version 2 … match ✓".

Class Picker's own `Index.html` does not change.

## Student voting (optional)
Students can't open an "Only myself" link. Make a second deployment: **Deploy → New deployment → Web app → Execute as: Me → Who has access: anyone in the district**. Copy that link, then paste it into Classroom Screen → ⚙ Settings → Student voting link. On that link students only ever see the voting page (English, Spanish, Vietnamese, with read-aloud). Every function that reads names or changes data refuses anyone who isn't the teacher.

## Files in src/
- `Code.gs`, `Screen.html`, `ScreenSync.html`, `Vote.html`: the real app (paste these into Apps Script).
- `mock-gas.js`, `t1.py`, `t2.py`, `gs-test.js`: for the preview and testing only.
