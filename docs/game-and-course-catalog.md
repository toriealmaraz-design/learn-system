# NexusLearn — 3D Game and Interactive Course Catalog

This file lists open-source, browser-based 3D games and interactive code-teaching
repositories that can be picked directly into NexusLearn. Each entry keeps its
original code and license; only the name, colors and logo are branded to NexusLearn.

Integration rule: clone into `external/` (gitignored), copy the built or static
output into `frontend/public/`, and link from `frontend/src/pages/student/Arcade.jsx`.
Prefer games with permissive licenses (MIT, Apache 2.0, BSD) and a single HTML file
or a small Vite build. Games with "all rights reserved" or Patch-only licenses
cannot be taken off their host.

## Section A — 3D browser games (open source, permissive license)

### A1. Three.js games (MIT or Apache 2.0, full source)

| # | Game | Genre | Tech | License | Source repo | Play link | Embed / integration notes |
|---|------|-------|------|---------|-------------|-----------|---------------------------|
| 1 | The Lost Storm | Isometric action RPG | Three.js, TypeScript, Vite | MIT | https://github.com/marginsystems/the-lost-storm | https://theloststorm.com | Build with Vite, copy dist to public/games/the-lost-storm |
| 2 | Sky Isles | Floating-islands 3D adventure | Three.js, Vite, vanilla JS | MIT | https://github.com/stas4000/sky-isles | https://sky-isles.bles-software.com | Single folder src/, no build magic; serve static |
| 3 | Apophenoth | Cosmic evolution / tower defense | Three.js, single HTML file | MIT | (unavailable — repo removed) | — | Repo deleted; substituted with Abyssal Garden (#27) in NexusLearn |
| 4 | Orbe3D | 3D endless runner | Three.js, TypeScript | MIT | https://github.com/Nain9Dev/Orbe3D | https://orbe.naindev.com | Zero assets, synthesized audio; static deploy |
| 5 | Island (StarKnightt) | Open-world tropical island | Three.js, WebGPU | MIT | https://github.com/StarKnightt/island | — | Vite + pnpm; heavy, WebGPU only |
| 6 | TinyWorld | 3-island exploration | React 19, R3F, Three.js, Vite | MIT | https://github.com/zann06/TinyWorld | https://zann06.github.io/TinyWorld | React stack matches NexusLearn frontend |
| 7 | Island Survival | 3D survival (craft/build/hunt) | Three.js, Rapier, TypeScript, Vite | MIT | https://github.com/alexandrosang21/island-survival | https://forest.angelov.gr | Vite build; copy dist |
| 8 | Cinderwatch | Tower defense | Three.js r170, single HTML | MIT | https://github.com/kevintngo/cinderwatch | browsergaming.com | Single HTML file, no server |
| 9 | Lanternfall | Idle battler | Three.js r158, single HTML | (no license stated) | https://github.com/loktar00/lanternfall | browsergaming.com | Single HTML file |
| 10 | Meridian | Open-world streaming city | Three.js 0.160, CDN, no build | (no license stated) | https://github.com/mirzaaghazadeh/meridian-engine | browsergaming.com | Modules + small server |
| 11 | Solar | Space sandbox | Three.js 0.186.1, Vite | MIT | https://patch.gg/games/blendi/solar/source | browsergaming.com | Vite build |
| 12 | Siege Wing | Helicopter action | Three.js r170, no build | (no license stated) | https://github.com/wjw12/siege-wing | browsergaming.com | Modules + small server |
| 13 | Cayley | Flight simulator | Three.js r184, no build | MIT | https://github.com/lauramionel/cayley-flight-simulator | browsergaming.com | python3 -m http.server |
| 13b | ex-baron (Baron Flight) | Biplane flying | Three.js, Vite, TypeScript | BSD-2 | https://github.com/dai-studio/ex-baron | — | Vite build; copy dist to public/games/ex-baron |
| 14 | Hollowmere | PS1-style adventure | Three.js 0.180 + Rapier, CDN | (no license stated) | https://github.com/icurtis1/dark-fantasy | browsergaming.com | No build step |
| 15 | Quarantine | Co-op horror shooter | Three.js 0.186.1, Rapier, Vite | MIT (code), CC0 (art) | https://patch.gg/games/blendi/quarantine/source | browsergaming.com | Vite build; assets CC0 |
| 16 | Petalwake | Broom flight over island | Three.js r187, no build | MIT | https://github.com/jjcm/petalwake | browsergaming.com | python3 tools/serve.py |
| 17 | Papertrails | Walking adventure | Three.js 0.187, Vite | MIT | https://github.com/xikhar/papertrails | browsergaming.com | Vite build |
| 18 | Unsung Vale | Third-person RPG | Three.js 0.187, three-mesh-bvh, Vite | MIT (code) | https://github.com/Leonxlnx/unsung-vale | browsergaming.com | Vite build; audio not covered |
| 19 | Hold the Wall | Castle defense (co-op) | Three.js r187, no build | Patch license | https://patch.gg/games/chris/hold-the-wall/source | browsergaming.com | Patch license — cannot take off Patch |
| 20 | Dragon Aces | Online dogfights | Three.js 0.186.1, Node ws, esbuild | MIT (code) | https://github.com/abouchedidxcode/public-dragon-aces | browsergaming.com | Needs room server |
| 21 | Siege | Zombie survival (co-op) | Three.js 0.186.0 WebGPU, TSL, Vite | MIT | https://patch.gg/games/nick/siege/source | browsergaming.com | Vite build; WebGPU |
| 22 | Small Magic | Wizard duels + sandbox | Three.js 0.186.1, Vite | Patch license | https://patch.gg/games/blendi/small-magic/source | browsergaming.com | Patch license |
| 23 | KICKOFF | Rocket-car soccer (online) | Three.js 0.186.1, postprocessing, Vite | MIT (code), CC0 (art) | https://patch.gg/games/blendi/kickoff/source | browsergaming.com | Needs host/client; has tests |
| 24 | Spirit Call | Top-down action | Three.js 0.186.1, Ritmo, Preact, Vite | Apache 2.0 | https://github.com/SandroMaglione/spirit-call | browsergaming.com | Vite build |
| 25 | Bunker Busters | First-person heist | Three.js 0.187 WebGPU, Rapier, Vite | MIT (code) | https://github.com/L0nE-F0x/Bunker-Busters | browsergaming.com | Vite build; models/voice not covered |
| 26 | Little City | City builder | Three.js 0.187, Vite | MIT | https://github.com/yaoderek/littlecity.io | browsergaming.com | Large (196k lines); Vite build |
| 27 | Abyssal Garden | Underwater world | WebGPU, WGSL, esbuild | MIT | https://github.com/Noniv/abyssal-garden | browsergaming.com | Single HTML file, no assets |
| 28 | Voidlight Depths | Space dungeon crawl | WebGL 2, no build | (no license stated) | https://github.com/kevintngo/voidlight | browsergaming.com | 22 numbered files joined by script |
| 29 | Brushwild | Action RPG | WebGL 2 shaders, Preact, Vite | MIT | https://github.com/kevintngo/procedural-rpg | browsergaming.com | Vite build |
| 30 | Lumenwake | Action RPG | WebGL 2 GLSL, Vite | MIT | https://github.com/kevintngo/lumenwake | browsergaming.com | Builds to one HTML file |
| 31 | Kestrel Head | Circuit racing | Rust engine, WebGPU | MIT | https://github.com/SamG-Coder/solstice-racing | browsergaming.com | Needs Cargo + Blender |
| 32 | Hollywoodland | Online RPG | Unreal Engine 5.9, C++, WebAssembly | MIT | https://github.com/coeurnix/hollywoodland | browsergaming.com | Needs UE5 build |
| 33 | The Bone King | Top-down action | Unreal Engine 5.9, C++ | (no license stated) | https://github.com/ScreepsPog/the-bone-king | browsergaming.com | Needs UE5 build |

### A2. PixiJS in 3D games

| # | Game | Genre | Tech | License | Source repo |
|---|------|-------|------|---------|-------------|
| 34 | Tabletop Grand Prix | Toy-car time attack | PixiJS 8.23 + @pixi/3d, Vite | All rights reserved | https://github.com/SandroMaglione/tabletop-grand-prix |
| 35 | Inkline Town | Town builder | PixiJS 8.23 + @pixi/3d, Vite | Apache 2.0 | https://github.com/SandroMaglione/inkline-town |
| 36 | KUZUSHI | Top-down action | PixiJS 8.23 + @pixi/3d, Vite | MIT | https://github.com/pixijs/open-games/tree/main/kuzushi |
| 37 | Night Run | Online truck racing | PixiJS 8.23 + @pixi/3d, Colyseus, Vite | MIT | https://github.com/pixijs/open-games/tree/main/night-run |

### A3. .io-style multiplayer games (Three.js)

| # | Game | Genre | Tech | License | Source repo | Play link |
|---|------|-------|------|---------|-------------|-----------|
| 38 | AMAR.IO | agar.io in 3D (fly, split, grow) | Three.js, single HTML, WebRTC (Trystero) | (single file, no license stated) | https://github.com/onehundredapps/amar.io | https://onehundredapps.github.io/amar.io |
| 39 | SnakeIO (Neon Snake) | slither.io-style 3D snake | Three.js, Node.js + WebSockets | (not stated) | https://github.com/DamonDrage/SnakeIO | — |
| 40 | Simple3DOnlineWebGame | Multiplayer colored cubes | Three.js, Socket.io, Node | MIT | https://github.com/upsilun/Simple3DOnlineWebGame | — |
| 41 | TOSIOS | Open-source .io shooter | Browser multiplayer | MIT | https://github.com/halftheopposite/TOSIOS | — |
| 42 | Ravok | FPS/TPS browser shooter | Three.js, Rapier, TypeScript | Apache 2.0 (code), CC BY 4.0 (art) | https://github.com/mshaheerz/ravok | — |
| 43 | Backrooms Online | 3D exploration/survival horror | React Three Fiber, Three.js, TypeScript, Vite | MIT | https://github.com/SimonSaysGiveMeSmile/backroom | https://backrooms.online |
| 44 | Arcade 3D | 5 games in one tab (open world, TDM, BR, destruction, rocket) | Next.js, Three.js, MIT | MIT | https://github.com/webgl-games/arcade-3d | https://webgl-games.github.io/arcade-3d |
| 45 | Journey of Worlds | Multiplayer 3D sandbox (build/drive/sail/fly) | Three.js, Node.js | (not stated) | https://github.com/bettabender/journey-of-worlds | https://journeyofworlds.com |

### A4. Embeddable .io / arcade games (iframe, no source needed)

These are hosted games you can drop into an iframe. Use only where the host allows embedding.

| # | Game / site | Type | Embed snippet |
|---|-------------|------|---------------|
| 46 | slowroads.io | Endless 3D driving (zen) | Proprietary (CC BY-NC-ND 4.0); no official embed allowed. Do NOT re-host. Link out only. |
| 47 | play3dbox.pages.dev | 64,300 2D/3D games catalog | `<iframe src="https://play3dbox.pages.dev/play.html?id=game-0001" width="840" height="580" ...>` |
| 48 | exebrowser.com | 15 small 3D games (pinball, etc.) | `<iframe src="https://exebrowser.com/embed/space-cadet-open/" ...>` (credit line required) |
| 49 | helixjump.world | Helix Jump | `<iframe src="https://helixjump.world/embed/game/" width="480" height="720" ...>` |
| 50 | forkspawn.acoco.ai | Browser FPS | `<iframe src="https://forkspawn.acoco.ai/embed" ...>` |
| 51 | fusionery.com | AI-built 3D game embeds | `<iframe src="https://app.fusionery.com/embed/critter-command" ...>` |

### A5. Curated indexes (for picking more)

- sqwu/awesome-threejs-games — 70+ Three.js games with play links and source: https://github.com/sqwu/awesome-threejs-games
- browsergaming.com open-source guide — 31 recent 3D games with licenses: https://browsergaming.com/guides/open-source-browser-games
- 0xmariowu/awesome-threejs-games — 18 games with source: https://github.com/0xmariowu/awesome-threejs-games

## Section B — Interactive code-teaching systems (browser-based, run real code)

These match the "learn-code" style: a full in-browser code school with editor, runner and progress.

| # | Repo | Subject | Size | Tech | License | Live link |
|---|------|---------|------|------|---------|-----------|
| 1 | learn-code-foundation (already integrated) | HTML/CSS/JS | Full app | Static HTML/JS | MIT | frontend/public/learn-code |
| 2 | ali-kin4/py-quest-interactive-tutor | Python (CS50P) | 14 lessons, 30 practice | Pyodide, no build | MIT | https://ali-kin4.github.io/py-quest-interactive-tutor |
| 3 | DagaVedant/Python-Examples | Python beginners | 110 lessons, 12 units | Pyodide, Vercel | MIT | https://pythonexamples.vercel.app |
| 4 | haihv/learn-python | Python (lessons/workshops/labs) | Next.js | Pyodide, CodeMirror 6 | MIT | — |
| 5 | Matswm86/pylearn | Python (400 exercises) | 400 exercises | Pyodide | MIT | https://pytor.mwmai.no |
| 6 | MehulKumars/platform-zero | Python, JS, TS, SQL, Go, C++, React | 226 lessons, 52 problems, 48 projects | Pyodide, Go compiler, SQLite, Vite | MIT | — |
| 7 | chaitanyavaka/pyladder | Python practice | Browser editor + tests | Pyodide | (not stated) | https://chaitanyavaka.github.io/pyladder |
| 8 | colingng/pyquest | Python (14 days) | 215 exercises | Single HTML, Pyodide | MIT | https://colingng.github.io/pyquest |
| 9 | geancarlogalanza-lab/PyQuest | Python (gamified) | 505 exercises, 30 modules | Pyodide, offline-first | (not stated) | https://geancarlogalanza-lab.github.io/PyQuest |
| 10 | geantrindade/python-for-adhd | Python (ADHD-friendly) | 44 stops, 13 chapters | Pyodide | MIT | — |
| 11 | pythonarena.org | Python (Helsinki MOOC) | 65 modules, 828 challenges | CPython 3.14 WASM | CC BY-NC-SA 4.0 (content), MIT (code) | https://pythonarena.org |

## Section C — English reading course (already integrated)

- english-reading-course (CC BY 4.0 content / MIT tools): frontend/public/reading-course

## Integrated into NexusLearn (7 picks)

These are now live under `frontend/public/` and linked from `frontend/src/pages/student/Arcade.jsx`.

1. Abyssal Garden (MIT, WebGPU) — substituted for the unavailable Apophenoth. Path: `/games/abyssal-garden/`
2. TinyWorld (React 19 + R3F, MIT). Path: `/games/tinyworld/`
3. Sky Isles (Three.js, MIT) — substituted for the too-large The Lost Storm. Path: `/games/sky-isles/`
4. ex-baron / Baron Flight (BSD-2, Vite). Path: `/games/ex-baron/`
5. Cayley / Cayley Flight (MIT, no build). Path: `/games/cayley/`
6. Platform Zero (multi-language code school, MIT). Path: `/courses/platform-zero/`
7. PyQuest (colingng, single HTML, MIT). Path: `/courses/pyquest/`
8. PhET Simulations (CC BY 4.0, embedded). Path: `/games/phet/`
9. Blockly Games (Apache 2.0, hosted). Path: external link `https://blockly.games`
10. Web-Dev-For-Beginners (MIT, hosted). Path: external link `https://microsoft.github.io/Web-Dev-For-Beginners/`

### Not integrated

- Apophenoth: repository removed from GitHub; use Abyssal Garden instead.
- The Lost Storm: repository is very large (slow clone); use Sky Isles instead.
- slowroads.io and other "all rights reserved" / Patch-licensed games: link out only, never re-host.

## Notes on licensing and branding

- Keep the original copyright and license notice in each integrated folder.
- Re-brand only: product name -> NexusLearn, primary color -> violet #7C3AED, theme dark/light, logo "N".
- Do not re-host games marked "all rights reserved" or "Patch license" (cannot leave Patch).
- slowroads.io is proprietary (CC BY-NC-ND 4.0): link out only, never re-host or modify.
- Art/model/audio assets often have separate licenses (see each repo's CREDITS/MISSING_ASSETS).
