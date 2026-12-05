# Tool kit v1 — the shared top bar

Every student tool has the same block pasted near the top of its `index.html`, between
`<!-- ===== TOOL KIT v1 START` and `<!-- ===== TOOL KIT v1 END ===== -->`.
The block is identical everywhere; only the settings on `<div id="kit-bar" ...>` change.

| Setting | What it does |
|---|---|
| `data-repo` | The tool's GitHub repo, used for the teacher-only **Edit code** link |
| `data-adopt` | The tool's own buttons to move into the bar (CSS selectors). A `+` at the end also hides the empty spot left behind |
| `data-dark` | `tool` = tool has its own dark button · `kit` = bar adds one · `none` = tool has no dark mode (bar stays light) · `always` = tool is always dark |

**Teacher unlock:** type `scavila` anywhere on any tool. The purple Edit code button appears on every tool on that Chromebook (saved as `avila-teacher` in browser storage). Type it again to hide it.

**Dark mode chosen with the bar's button** is saved as `avila-theme` and shared by the tools that use `data-dark="kit"`.

## Current settings (updated Dec 5, 2026)

| Repo | data-adopt | data-dark |
|---|---|---|
| density | `.langs` | none |
| cohesion-adhesion-simulation | — | kit |
| Food-webs | `#theme-toggle #seg-lang+` | tool |
| Population-Ecology | `#theme-btn #seg-lang+` | tool |
| salinity | `.seg[aria-label=Language]` | kit |
| Oceans-Seas-and-Currents | — | none |
| sampling-methods | — | kit |
| population-estimating | — | kit |
| G-cylinder-water-displacement- | — | none |
| GC-practice | — | none |
| experimental-design | — | none |
| video-response | — | always |
| avilaja-schs.github.io (this home page) | — | kit (All tools link hidden) |
| Food-webs, Population-Ecology, sampling-methods | — (bar re-added Dec 5, 2026) | tool / tool / kit |
| microscope | — | tool |
| HAB | — | tool |
| AP-biology-genetics | — | tool |
| seaweed-id (folder in this repo) | — · data-repo is `avilaja-schs.github.io/edit/main/seaweed-id/index.html?` so Edit code opens the right file | tool |
| marine-organism-of-the-week, bio-organims-of-the-week | no bar on purpose: full-screen projector slides | — |

## Adding a new tool
1. Paste the kit block right after `<body>` (or after the first `</style>` if the file has no `<body>` tag).
2. Set `data-repo`, `data-adopt`, `data-dark`.
3. Add a card for it in this repo's `index.html`.

## Known leftovers
- Density Lab shows two bars stacked (kit bar + its own navigation bar).
- The bar's Dark mode button is English only.
- Several tools are missing `<!doctype html>`; not added yet (it can shift layouts).
- sampling-methods and population-estimating appear to be two versions of Sample & Estimate.
