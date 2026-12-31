#!/usr/bin/env python3
"""
Builds Mr. Avila's class website (Home, Biology, Marine Biology) from the lists below.

To change the site, edit the lists and run:  python3 build_site.py
 - THIS_WEEK: which labs show in the "This week" box on each page
 - LABS: every lab, its picture, description and tags
 - SECTIONS: which units each class has, and which labs are in each unit
Pages are written next to this file: index.html, biology/index.html, marine-biology/index.html
"""
import html, os

BASE = "https://avilaja-schs.github.io/"
HERE = os.path.dirname(os.path.abspath(__file__))
SITE_TITLE = "Mr. Avila's Science"

# slug = the lab's folder on the site (avilaja-schs.github.io/<slug>/)
LABS = {
  "seaweed-id": dict(name="Seaweed ID Lab", emo="🌿", tags=["TEST PREP", "EN · ES · VI"],
     desc="Learn the 12 Algae Lab stations: the phylum and common name of each seaweed, from real photos. Practice with flashcards, label the parts of kelp, then take the test."),
  "HAB": dict(name="Harmful Algal Blooms", emo="🦠", tags=["TEST PREP", "EN · ES · VI"],
     desc="Meet 6 toxic algae. See where they bloom on a map, which toxins they make, and which animals and people they hurt."),
  "marine-organism-of-the-week": dict(name="Marine Organism of the Week", emo="🐙", tags=["Weekly"],
     desc="A new ocean organism each week, with its phylum, habitat and a fun fact."),
  "Oceans-Seas-and-Currents": dict(name="Ocean Currents & Gyres", emo="🌊", tags=["3D globe"],
     desc="Spin a 3D globe to find the oceans, seas, major currents and the five gyres."),
  "Food-webs": dict(name="Food Web Detective", emo="🦈", tags=["TEST PREP", "EN · ES · VI"],
     desc="Follow the arrows to count trophic levels, track energy, and predict what happens when one species disappears."),
  "GC-practice": dict(name="Graduated Cylinder Lab", emo="📏", tags=["Lab skills"],
     desc="Read the volume at the bottom of the meniscus on cylinders with different scales."),
  "G-cylinder-water-displacement-": dict(name="Displacement Lab", emo="🧪", tags=["Lab skills"],
     desc="Find an object's volume by how much the water rises in the cylinder."),
  "density": dict(name="Density Lab", emo="🧊", tags=["Lab skills"],
     desc="Drop blocks in water, measure mass and volume, and calculate density. Will it sink or float?"),
  "cohesion-adhesion-simulation": dict(name="Drops on a Penny", emo="🪙", tags=["Simulation"],
     desc="How many drops fit on a penny? Zoom in to see cohesion, adhesion and surface tension."),
  "salinity": dict(name="Salinity Scale-Up", emo="🧂", tags=["Math practice"],
     desc="Draw the problem, scale it up, and find the salinity of seawater in ppt."),
  "cell-explorer": dict(name="Cell Explorer Lab", emo="🧫", tags=["TEST PREP", "EN · ES · VI"],
     desc="Explore animal, plant and bacterial cells. Zoom into the nucleus, membrane, mitochondria and chloroplasts, compare cells, tour Cell City, and follow a protein."),
  "microscope": dict(name="Microscope 3D Lab", emo="🔬", tags=["TEST PREP", "EN · ES · VI"],
     desc="Turn a 3D microscope, find each part, and learn the steps to focus a slide."),
  "AP-biology-genetics": dict(name="Genetics Detective", emo="🫛", tags=["TEST PREP", "EN · ES · VI"],
     desc="Solve genetics cases: alleles, genotypes, phenotypes, Punnett squares and pedigrees."),
  "Population-Ecology": dict(name="Population Detective", emo="🦌", tags=["TEST PREP", "EN · ES · VI"],
     desc="Births, deaths, J and S curves, carrying capacity, predators and prey, and human population growth."),
  "sampling-methods": dict(name="Sample & Estimate", emo="🐟", tags=["TEST PREP"],
     desc="Count a few, estimate the whole population with quadrats and mark-recapture."),
  "experimental-design": dict(name="Experimental Design", emo="🧬", tags=["Practice"],
     desc="Read a scenario and find the independent variable, dependent variable, and the groups."),
  "bio-organims-of-the-week": dict(name="Biology Organism of the Week", emo="🦋", tags=["Weekly"],
     desc="A new living thing each week, with how it is classified and why it is amazing."),
  "biochemistry": dict(name="Biochemistry Labs", emo="🧪", tags=["TEST PREP", "EN · ES · VI"],
     desc="7 labs: enzyme model, food tests, liver and potato enzymes, enzyme clinic, build a macromolecule, Murder and a Meal, and osmosis."),
  "cell-cycle-lab": dict(name="Cell Cycle Lab", emo="🔄", tags=["TEST PREP", "EN · ES · VI"],
     desc="Watch mitosis and meiosis step by step, with checkpoints, plant vs. animal cells, and crossing over."),
  "dna-replication": dict(name="DNA Replication Lab", emo="🧬", tags=["TEST PREP", "EN · ES · VI"],
     desc="Watch DNA copy itself, then drag helicase, primase, DNA polymerase and ligase onto the fork."),
  "photosynthesis-lab": dict(name="Photosynthesis Lab", emo="🌱", tags=["TEST PREP", "EN · ES · VI"],
     desc="Change the light, CO2 and temperature for Elodea, giant kelp or diatoms, then balance the equation."),
  "clam-dissection": dict(name="Clam Dissection Prep", emo="🐚", tags=["Dissection", "EN · ES · VI"],
     desc="Find the parts of a clam on a drawing and a real photo before the lab, then take the 30-question test."),
  "density-detective": dict(name="Density Detective", emo="🔎", tags=["Math practice", "EN · ES · VI"],
     desc="Use the units to find mass, volume or density in ocean word problems, with the density triangle and a calculator."),
  "natural-selection": dict(name="Natural Selection Lab", emo="🦋", tags=["Game", "TEST PREP", "EN · ES · VI"],
     desc="Be the bird hunting peppered moths, use real Galápagos finch drought data, and steer evolution on Planet Zorb."),
  "protein-synthesis": dict(name="Protein Synthesis Lab", emo="📜", tags=["TEST PREP", "EN · ES · VI"],
     desc="Transcribe the real hemoglobin gene, translate codons into a protein, and test mutations like sickle cell."),
  "homeostasis": dict(name="Homeostasis Lab", emo="🌡️", tags=["TEST PREP", "EN · ES · VI"],
     desc="Keep body temperature, blood sugar and water in balance, then help a salmon move between salt and fresh water."),
  "tides": dict(name="Tides and Tide Pools", emo="🌕", tags=["Real data", "TEST PREP", "EN · ES · VI"],
     desc="Live NOAA tides, an Earth–moon–sun tide simulator for 5 places, spring and neap tides, intertidal zones, and a tide pool trip planner."),
  "kelp-forest": dict(name="Kelp Forest Lab", emo="🦦", tags=["Game", "TEST PREP", "EN · ES · VI"],
     desc="Solve the otter–urchin–kelp food web puzzle, then keep a California kelp forest alive for 20 years."),
  "ocean-acidification": dict(name="Ocean Acidification Lab", emo="🫧", tags=["Simulation", "TEST PREP", "EN · ES · VI"],
     desc="Add CO2 to buffered seawater and to water with no buffer, read the pH, and see what happens to shells."),
  # url = a lab that lives somewhere else (not avilaja-schs.github.io/<slug>/), e.g. a Google Apps Script game
  "ocean-battleship": dict(name="Ocean Battleship", emo="🚢", tags=["Game", "2 players", "EN · ES · VI"],
     url="https://script.google.com/a/macros/esuhsd.org/s/AKfycbw5i1YyCNziHWD1nSFCDBfGQxUfQ33AgAOtCpeeuCvJUI7rWELhuVjoy133LG7cVQJx/exec",
     desc="Hide 5 currents, oceans and seas, then take turns finding your partner's on the world map. Sign in with your school Google account."),
  "video-response": dict(name="Video Submission", emo="🎥", tags=["Turn in work"],
     desc="Record a video response and turn it in."),
}

SECTIONS = {
  "biology": dict(
    title="Biology", emo="🧬", color="#2e7d4f", dark="#7fd39a",
    blurb="Cells, genetics, ecology, and how scientists ask questions.",
    units=[
      ("Science skills", "Plan a fair test and use a microscope.", ["experimental-design", "microscope", "GC-practice", "G-cylinder-water-displacement-", "density-detective"]),
      ("Biochemistry", "Enzymes, nutrients, the molecules of life, and osmosis.", ["biochemistry"]),
      ("Cells", "The parts of cells, how cells divide, and how plants make food.", ["cell-explorer", "cell-cycle-lab", "photosynthesis-lab"]),
      ("Genetics", "How DNA is copied, how genes make proteins, and how traits pass from parents to offspring.", ["dna-replication", "protein-synthesis", "AP-biology-genetics"]),
      ("Evolution", "How populations change over generations by natural selection.", ["natural-selection"]),
      ("The human body", "How the body keeps temperature, sugar and water in balance.", ["homeostasis"]),
      ("Ecology", "Food webs, populations, and how we count them.", ["Food-webs", "Population-Ecology", "sampling-methods"]),
      ("Every week", "", ["bio-organims-of-the-week", "video-response"]),
    ]),
  "marine-biology": dict(
    title="Marine Biology", emo="🌊", color="#0a6a8a", dark="#5cc6e0",
    blurb="The properties of seawater, how the ocean moves, and the life it holds.",
    units=[
      ("Water and lab skills", "Measure carefully and see what makes water special.", ["GC-practice", "G-cylinder-water-displacement-", "density", "density-detective", "cohesion-adhesion-simulation", "salinity"]),
      ("Ocean systems", "Currents, gyres, and the seas they connect.", ["Oceans-Seas-and-Currents", "ocean-battleship"]),
      ("Tides and the shore", "Real tides, the moon, and life in the intertidal zones.", ["tides"]),
      ("Ocean change", "How extra CO2 changes seawater and the animals that build shells.", ["ocean-acidification"]),
      ("Ocean life", "Seaweeds, algal blooms, photosynthesis, clams, kelp forests, marine food webs, and counting populations with mark and recapture.", ["seaweed-id", "HAB", "photosynthesis-lab", "clam-dissection", "kelp-forest", "Food-webs", "sampling-methods"]),
      ("Every week", "", ["marine-organism-of-the-week", "video-response"]),
    ]),
}

THIS_WEEK = {"biology": ["microscope"], "marine-biology": ["seaweed-id", "HAB"]}

# ------------------------------------------------------------------ page parts
e = html.escape

CSS = """
:root{--bg:#f3f7f6;--surface:#fff;--ink:#10303b;--muted:#557481;--line:#d3e1e4;--accent:#0a7584;--font:"Lexend","Segoe UI",system-ui,sans-serif;color-scheme:light}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]){--bg:#0b1b21;--surface:#11262e;--ink:#e2eff2;--muted:#8fb0ba;--line:#24434d;--accent:#3ec1d0;color-scheme:dark}}
:root[data-theme=dark]{--bg:#0b1b21;--surface:#11262e;--ink:#e2eff2;--muted:#8fb0ba;--line:#24434d;--accent:#3ec1d0;color-scheme:dark}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font-family:var(--font);font-size:17px;line-height:1.55}
a{color:var(--accent)}
.wrap{max-width:1100px;margin:0 auto;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}
/* top bar */
.site-head{background:var(--surface);border-bottom:1px solid var(--line);position:sticky;top:0;z-index:10}
.site-head .wrap{display:flex;align-items:center;gap:6px 18px;flex-wrap:wrap;min-height:60px;padding-top:6px;padding-bottom:6px}
.brand{font-weight:700;font-size:1.1rem;color:var(--ink);text-decoration:none;margin-right:auto}
.nav{display:flex;gap:4px;flex-wrap:wrap}
.nav a{color:var(--ink);text-decoration:none;font-weight:500;padding:8px 12px;border-radius:10px;min-height:44px;display:inline-flex;align-items:center}
.nav a:hover{background:color-mix(in srgb,var(--accent) 10%,transparent)}
.nav a[aria-current=page]{background:var(--accent);color:#fff}
:root[data-theme=dark] .nav a[aria-current=page]{color:#06201d}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]) .nav a[aria-current=page]{color:#06201d}}
/* hero */
.hero{padding:44px 0 30px}
.hero h1{font-size:clamp(2rem,5vw,3rem);line-height:1.08;letter-spacing:-.02em;margin:0 0 10px;text-wrap:balance}
.hero p{margin:0;color:var(--muted);font-size:1.1rem;max-width:62ch}
.sec-hero{background:var(--sec);color:#fff;padding:40px 0 34px}
.sec-hero h1{font-size:clamp(2rem,5vw,3rem);margin:0 0 8px;line-height:1.1}
.sec-hero p{margin:0;opacity:.92;font-size:1.1rem}
.jump{display:flex;gap:8px;flex-wrap:wrap;margin-top:18px}
.jump a{color:#fff;text-decoration:none;border:1.5px solid rgba(255,255,255,.6);border-radius:999px;padding:6px 14px;font-size:.92rem;min-height:40px;display:inline-flex;align-items:center}
.jump a:hover{background:rgba(255,255,255,.15)}
/* class doors on home */
.doors{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:18px;margin:8px 0 10px}
.door{display:block;text-decoration:none;color:#fff;background:var(--sec);border-radius:18px;padding:26px 24px 22px;position:relative;overflow:hidden;min-height:190px}
.door .big{font-size:3rem;line-height:1}
.door h2{margin:10px 0 4px;font-size:1.7rem}
.door p{margin:0 0 14px;opacity:.92}
.door .go{font-weight:700}
.door:hover .go{text-decoration:underline}
.door:focus-visible,.lab a:focus-visible,.nav a:focus-visible{outline:3px solid #f4a23c;outline-offset:3px}
/* this week */
.week{background:color-mix(in srgb,#f5c518 16%,var(--surface));border:2px solid #e2b007;border-radius:16px;padding:18px 20px;margin:26px 0}
.week h2{margin:0 0 4px;font-size:1.3rem}
.week ul{margin:8px 0 0;padding:0;list-style:none;display:flex;flex-direction:column;gap:6px}
.week li a{font-weight:500;font-size:1.05rem}
.week .cls{font-size:.85rem;color:var(--muted)}
/* units + labs */
.unit{padding:34px 0 6px;scroll-margin-top:72px}
.unit>h2{font-size:1.6rem;margin:0;color:var(--sec-ink)}
.unit>p.u{margin:2px 0 16px;color:var(--muted)}
.labs{display:flex;flex-direction:column;gap:16px}
.lab{display:grid;grid-template-columns:minmax(0,300px) minmax(0,1fr);gap:18px;background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:14px;align-items:center}
@media (max-width:680px){.lab{grid-template-columns:1fr}}
.lab .pic{display:block;border-radius:10px;overflow:hidden;aspect-ratio:16/10;background:color-mix(in srgb,var(--sec) 14%,var(--surface));border:1px solid var(--line)}
.lab .pic img{width:100%;height:100%;object-fit:cover;object-position:top left;display:block}
.lab .pic .tile{width:100%;height:100%;display:grid;place-items:center;font-size:4rem}
.lab h3{margin:0 0 4px;font-size:1.3rem}
.lab h3 a{color:var(--ink);text-decoration:none}
.lab h3 a:hover{color:var(--sec-ink);text-decoration:underline}
.lab p{margin:0 0 10px;color:var(--muted)}
.tags{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}
.tag{font-size:.78rem;border:1px solid var(--line);border-radius:999px;padding:2px 9px;color:var(--muted)}
.tag.prep{background:#f5c518;border-color:#c79d00;color:#2b2200;font-weight:700}
.open{display:inline-flex;align-items:center;gap:6px;background:var(--sec);color:#fff;text-decoration:none;font-weight:700;border-radius:10px;padding:10px 16px;min-height:44px}
.open:hover{filter:brightness(1.1)}
.site-foot{margin-top:48px;border-top:1px solid var(--line);padding:22px 0 40px;color:var(--muted);font-size:.9rem}
"""

def head(title, rel):
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e(title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Lexend:wght@400;500;700&display=swap">
<style>{CSS}</style>
</head>
<body>"""

def topbar(rel, current):
    links = [("Home", f"{rel}", "home"), ("Biology", f"{rel}biology/", "biology"), ("Marine Biology", f"{rel}marine-biology/", "marine-biology")]
    nav = "".join(f'<a href="{h}"{" aria-current=page" if k == current else ""}>{e(t)}</a>' for t, h, k in links)
    return f'<header class="site-head"><div class="wrap"><a class="brand" href="{rel}">🔬 {e(SITE_TITLE)}</a><nav class="nav" aria-label="Main">{nav}</nav></div></header>'

BACK_BLOCK = '<!-- ===== BACK v1 (big Back button on phones; same block on every page without the kit bar) ===== -->\n<style id="back-v1-css">\n#kit-back { display: none; }\n@media (max-width: 820px), (pointer: coarse) {\n  #kit-back { display: inline-flex; align-items: center; gap: 6px; position: fixed; z-index: 2147483000; left: max(12px, env(safe-area-inset-left, 0px)); bottom: max(12px, env(safe-area-inset-bottom, 0px));\n    min-height: 52px; padding: 0 20px; border-radius: 999px; border: 2px solid #ffffff; background: #0a7584; color: #ffffff; font: 700 18px/1 "Lexend", "Segoe UI", system-ui, sans-serif; box-shadow: 0 4px 14px rgba(0,0,0,.35); cursor: pointer; }\n  body.kit-has-back { padding-bottom: 84px !important; }\n}\n@media print { #kit-back { display: none !important; } }\n</style>\n<script id="back-v1-js" data-home="../" data-up="1">\n(function () {\n  // Goes back to the page the student came from on this site; otherwise to HOME (set on the script tag).\n  var me = document.currentScript, HOME = (me && me.getAttribute("data-home")) || "https://avilaja-schs.github.io/", UP = !!(me && me.getAttribute("data-up")); // data-up: class page, Back goes up to Home\n  // remember avilasci.org if the student started there, so class pages can send them back to it\n  try { var r0 = document.referrer ? new URL(document.referrer) : null; if (r0 && /(^|\\.)avilasci\\.org$/.test(r0.host)) sessionStorage.setItem("avs-from", r0.href); } catch (e) {}\n  function start() {\n    var b = document.createElement("button"); b.type = "button"; b.id = "kit-back"; b.setAttribute("aria-label", "Back");\n    b.innerHTML = \'<span aria-hidden="true">&#8592;</span> Back\';\n    b.addEventListener("click", function () {\n      if (typeof window.kitBack === "function" && window.kitBack()) return;\n      try {\n        var ref = document.referrer ? new URL(document.referrer) : null;\n        if (!UP && ref && ref.host === location.host && ref.href !== location.href) { location.href = ref.href; return; }\n        if (ref && /(^|\\.)avilasci\\.org$/.test(ref.host)) { location.href = ref.href; return; }\n        var from = sessionStorage.getItem("avs-from"); if (from) { location.href = from; return; }\n      } catch (e) {}\n      location.href = HOME;\n    });\n    document.body.appendChild(b); document.body.classList.add("kit-has-back");\n  }\n  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();\n})();\n</script>\n<!-- ===== BACK v1 END ===== -->\n'  # big phone Back button (BACK v1), class pages only

def foot(back=False):
    return (BACK_BLOCK if back else '') + '<footer class="site-foot"><div class="wrap">Every lab works on a phone or Chromebook, no sign-in needed. Labs marked <b>TEST PREP</b> send your passing score to Mr. Avila.</div></footer>\n</body>\n</html>\n'

def href(slug):
    """Where a lab opens: its own address if it has one, else its folder on this site."""
    return LABS[slug].get("url") or f"{BASE}{slug}/"

def pic(slug, rel):
    L = LABS[slug]
    if os.path.exists(os.path.join(HERE, "thumbs", slug + ".jpg")):
        inner = f'<img src="{rel}thumbs/{slug}.jpg" alt="" loading="lazy" width="640" height="400">'
    else:
        inner = f'<span class="tile" aria-hidden="true">{L["emo"]}</span>'
    return f'<a class="pic" href="{href(slug)}" tabindex="-1" aria-hidden="true">{inner}</a>'

def lab_card(slug, rel):
    L = LABS[slug]
    tags = "".join(f'<span class="tag{" prep" if t == "TEST PREP" else ""}">{e(t)}</span>' for t in L["tags"])
    return (f'<article class="lab">{pic(slug, rel)}<div><h3><a href="{href(slug)}">{L["emo"]} {e(L["name"])}</a></h3>'
            f'<p>{e(L["desc"])}</p><div class="tags">{tags}</div>'
            f'<a class="open" href="{href(slug)}">Open lab <span aria-hidden="true">→</span></a></div></article>')

def sec_vars(S):
    return f'style="--sec:{S["color"]}"'

def week_box(keys, rel, show_class):
    items = []
    for k in keys:
        for slug in THIS_WEEK[k]:
            cls = f' <span class="cls">· {e(SECTIONS[k]["title"])}</span>' if show_class else ""
            items.append(f'<li><a href="{href(slug)}">{LABS[slug]["emo"]} {e(LABS[slug]["name"])}</a>{cls}</li>')
    return f'<section class="week" aria-labelledby="wk"><h2 id="wk">⭐ This week</h2><div>Start here. These are the labs we are using in class right now.</div><ul>{"".join(items)}</ul></section>'

DARK_FIX = "".join(
    f'.s-{k}{{--sec-ink:{S["color"]}}}@media (prefers-color-scheme:dark){{:root:not([data-theme=light]) .s-{k}{{--sec-ink:{S["dark"]}}}}}:root[data-theme=dark] .s-{k}{{--sec-ink:{S["dark"]}}}'
    for k, S in SECTIONS.items())

def write(path, text):
    full = os.path.join(HERE, path); os.makedirs(os.path.dirname(full) or HERE, exist_ok=True)
    open(full, "w", encoding="utf-8").write(text)

# ------------------------------------------------------------------ pages
def home():
    doors = "".join(
        f'<a class="door" href="{k}/" {sec_vars(S)}><span class="big" aria-hidden="true">{S["emo"]}</span>'
        f'<h2>{e(S["title"])}</h2><p>{e(S["blurb"])}</p><span class="go">Go to {e(S["title"])} →</span></a>'
        for k, S in SECTIONS.items())
    body = (topbar("", "home") + f'<style>{DARK_FIX}</style><main class="wrap">'
            '<section class="hero"><h1>Welcome to Mr. Avila\'s science labs</h1>'
            '<p>Pick your class to find practice labs, simulations and test prep. Everything works on a phone or Chromebook.</p></section>'
            f'<div class="doors">{doors}</div>{week_box(list(SECTIONS), "", True)}</main>')
    write("index.html", head(SITE_TITLE, "") + body + foot())

def section(k):
    S, rel = SECTIONS[k], "../"
    ids = [u[0].lower().replace(" ", "-") for u in S["units"]]
    jump = "".join(f'<a href="#{i}">{e(u[0])}</a>' for i, u in zip(ids, S["units"]))
    units = "".join(
        f'<section class="unit" id="{i}"><h2>{e(t)}</h2>' + (f'<p class="u">{e(sub)}</p>' if sub else '<p class="u"></p>') +
        f'<div class="labs">{"".join(lab_card(s, rel) for s in slugs)}</div></section>'
        for i, (t, sub, slugs) in zip(ids, S["units"]))
    body = (topbar(rel, k) + f'<style>{DARK_FIX}</style><div class="s-{k}" {sec_vars(S)}>'
            f'<section class="sec-hero"><div class="wrap"><h1>{S["emo"]} {e(S["title"])}</h1><p>{e(S["blurb"])}</p>'
            f'<nav class="jump" aria-label="Units">{jump}</nav></div></section>'
            f'<main class="wrap">{week_box([k], rel, False)}{units}</main></div>')
    write(f"{k}/index.html", head(f'{S["title"]} · {SITE_TITLE}', rel) + body + foot(True))

if __name__ == "__main__":
    for k in SECTIONS: assert all(s in LABS for u in SECTIONS[k]["units"] for s in u[2]), k
    home(); [section(k) for k in SECTIONS]
    print("built: index.html, " + ", ".join(f"{k}/index.html" for k in SECTIONS))
