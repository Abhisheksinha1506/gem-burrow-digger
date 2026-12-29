# Gem Burrow Digger

![Concept art: A digger dives for a gem as boulders tumble through a tunnel carved in gem-studded earth.](docs/concept-art.svg)

Dig through six caves, drop boulders on enemies, collect gems and reach the exit.

> Inspired by an older game. It is not affiliated with or endorsed by that game's creators or rights holders.

**Play it:** https://gem-burrow-digger.vercel.app

![gem-burrow-digger Architecture](docs/architecture.svg)

<details>
<summary>Technical Architecture &amp; Audit Flowchart (Mermaid)</summary>

```mermaid
flowchart TB
    subgraph Entry["1. Entry & Interface (JavaScript/HTML)"]
        UI["render.js, fx.js"]
    end
    subgraph Core["2. Audited Code Modules"]
        Logic["rock, crystal, cavern, soil"]
    end
    subgraph Data["3. State, Assets & Integrations"]
        Store["Local Runtime"]
        Audit["[AUDIT] No CI/CD workflow (.github/workflows)"]
    end
    UI -->|"Invokes / Events"| Logic
    Logic -->|"Reads / Writes"| Store
    Logic -.->|"Audit Finding"| Audit
```

</details>

## Features

- **Genre-faithful digging** — walk through dirt to clear
  it; walls, closed doors, boulders, and enemies block.
- **Boulder physics** — unsupported rocks fall multiple cells
  per tick, crushing enemies and the player they land on;
  walking into a supported rock pushes it one cell if the
  far side is free.
- **Collectibles & progression** — gems score 50 points,
  crushed foes score the genre-standard 1000, and each cave
  ends at a marked exit (▼).
- **Key, door, exit puzzle** — one cave requires finding the
  key to open all doors before the exit will complete the
  level.
- **Three enemy types** — Butterfly (horizontal-biased
  flutter), Fish (vertical-biased swim), and Slime (slow
  wander) with simple chase-when-near AI.
- **Six authored caves** — hand-designed 11–13-cell maps
  mixing dirt fields, boulder hazards, enemy packs, and the
  key/door finale.
- **Lives & scoring** — three lives, death reloads the
  current cave keeping score, win after cave six.
- **Headless-testable sim** — `tests/smoke.js` runs 26 checks
  under Node covering level data, digging, boulder falls and
  pushes, gem/score, enemy contact and crushing, key/door/
  exit logic, game over, and a 10,800-tick stability run.
- **Zero dependencies** — plain HTML5 canvas and vanilla JS.

## How to play / controls

Open `game/index.html` directly in any modern browser — no
server required.

| Action | Keys |
|---|---|
| Move / dig | Arrow keys or W/A/S/D |
| Start / advance | Enter |
| Quit to title | Escape |

Movement is grid-tick based (~11 ticks per second) for an
authentic retro feel. Reach the glowing exit marker to clear
each cave; grab gems for points; don't let enemies or
falling boulders touch you.

## Getting started

1. Clone or download this repository.
2. Open `game/index.html` in a browser, or run
   `python3 -m http.server` inside `game/` and visit
   `http://localhost:8000`.
3. Press Enter and play.

To verify the simulation without a browser:

```
node game/tests/smoke.js
```

To lint all JavaScript:

```
for f in game/js/*.js game/tests/*.js; do node --check "$f"; done
```

## Game content

Six caves progress from an open dirt field with a few
boulders and butterflies to dense boulder hazards with
mixed enemy packs, ending in a key-and-door puzzle cave.
Each map is 10–13 cells wide and 10 rows tall with wall
borders, periodic dirt, scattered rocks, gems, three enemy
types, one exit, and (in the finale) a key and locked
door. The HUD shows level, score, lives, and gem count.

## Project structure

```
game/            Playable browser game (static site)
  index.html     Entry point
  css/style.css  Page styling
  js/data.js     6 ASCII levels, enemies, scores, tick rate
  js/sim.js      Digging, boulder physics, enemy AI, items
  js/render.js   Canvas renderer: tiles, entities, HUD, screens
  js/game.js     Input shell and animation loop
  tests/smoke.js Headless Node smoke test (26 checks)
wiki/            Documentation wiki (open wiki/index.html)
  01-overview.md … 06-faq.md
docs/            Build plan, playtest notes, known issues
TITLE.txt        Canonical game title
DESCRIPTION.txt  One-line repo description
TOPICS.txt       GitHub topics
LICENSE          MIT license
TODO.md          Future work
BUILD_COMMANDS.txt  Lint/smoke commands used by the build gate
```

## Roadmap / known issues

See `docs/KNOWN_ISSUES.md` and `TODO.md`.

## Credits

- Code, art and text in this repository: the project author, with AI assistance.

## License

MIT, see [LICENSE](LICENSE). It covers this project's own code, art and text.
