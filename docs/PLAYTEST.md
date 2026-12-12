# Playtest Notes — Gem Burrow Digger

## Verified (headless)

`node game/tests/smoke.js` — 26/26 PASS:

- 6 rectangular levels; entities (boulders/enemies/gems/
  exit) placed; key/door/exit level flagged needsKey.
- Dirt digging, multi-cell boulder falls, horizontal push,
  gem +50, enemy contact costs a life, boulder crushes
  enemy (+1000), key opens doors, exit progression,
  game over at 0 lives, 10,800-tick stability run.

## Manual play notes

- Title: ENTER starts level 1. Arrows/WASD move (one cell
  per game tick, ~11 ticks/sec).
- Walk into dirt to dig it out. Walk into a boulder to push
  it if the cell beyond is free; unsupported boulders fall
  and crush whatever they land on.
- Gems +50; crushed foes +1000; reach the ▼ exit to clear.
  The key/door level requires the key first.
- 3 lives; death reloads the current cave. Clear all 6 to
  win.

## Feel observations

- Tick-based movement is deliberately retro; bumping into
  enemies is instant death minus shield-less rules.
- Levels are small (11-13 wide) and readable; later caves
  add keys/doors and denser boulder fields.
