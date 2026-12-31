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
| avilaja-schs.github.io (home site) | no bar since Dec 5, 2026: the class website (Home / Biology / Marine Biology) has its own top menu | — |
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

## Class website + "All tools" (Dec 5, 2026)
- The home site is built by `build_site.py` (lists of labs, units and This week at the top). Edit the lists, run `python3 build_site.py`, commit index.html, biology/, marine-biology/.
- Lab pictures live in `thumbs/<repo>.jpg` (640x400). A lab with no picture shows its emoji.
- In every tool's kit script, "All tools" now goes **back** to the class page the student came from (Home, Biology or Marine Biology) when they arrived from the site; otherwise it opens the home page. Organism of the Week slides have their own "← Back" button doing the same.
- TEST PREP labs also carry the "SCORE SEND v1" block (sends passing scores to the Lab Scores sheet via score-collector/Code.gs).
| biochemistry, cell-cycle-lab (folders in this repo, added Dec 31, 2026) | — · data-repo points at the folder's own file (like seaweed-id) | kit |
| dna-replication, photosynthesis-lab, clam-dissection, density-detective, hotspot-studio (folders, Dec 31, 2026) | no bar yet (built before the kit) | — |

## Labs built on the LAB KIT engine (Dec 31, 2026)
| Folder | Engine | Bar | Added |
|---|---|---|---|
| natural-selection/ | LAB KIT engine (../labkit) | kit | Dec 31 2026 |
| protein-synthesis/ | LAB KIT engine (../labkit) | kit | Dec 31 2026 |
| homeostasis/ | LAB KIT engine (../labkit) | kit | Dec 31 2026 |
| tides/ | LAB KIT engine (../labkit), live NOAA data + data.js snapshot | kit | Dec 31 2026 |
| kelp-forest/ | LAB KIT engine (../labkit) | kit | Dec 31 2026 |
| ocean-acidification/ | LAB KIT engine (../labkit) | kit | Dec 31 2026 |

## LAB KIT engine (labkit/)
Shared code for the newer labs: kit-core.js (language, read aloud, screens), kit-chart.js (graphs), kit-quiz.js (Practice, Test 2-of-2, TEST PREP certificate), kit.css.
Each lab folder has settings.js (window.LAB: key, title, mix of TEST PREP topics, certificate line, footer), one or more lab files that push their screen names into ORDER, and qs.js (LAB_QS + LAB_MAKERS).
A change in labkit/ changes all six labs, so test every lab after editing it.

## v1.1 (Dec 31, 2026): big phone Back button
- Kit bar block now adds `#kit-back` (bottom-left, only at ≤820 px wide or touch screens). It calls `window.kitBack()` first if the tool defines one (LAB KIT labs: go back to the lab list; in TEST PREP it asks before leaving), else acts like "All tools".
- "All tools"/Back go to the class page the student came from, or back to avilasci.org if they came from there (no more `history.back()`, which hash-based labs broke).
- Pages without the kit bar (dna-replication, photosynthesis-lab, clam-dissection, density-detective, seaweed-id, Biology and Marine Biology class pages) carry the stand-alone **BACK v1** block instead. Class pages use `data-up="1"`: Back goes up to Home, or to avilasci.org if the student started there (sessionStorage `avs-from`).
- Pushed to all 15 tool repos and this repo. Study Cards (study-hub repo) has its own `#phone-back` in src/pub.js.
