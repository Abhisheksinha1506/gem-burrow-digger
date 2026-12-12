# Game Design

## design

Only the genre loop survives: push boulders onto gems and enemies, avoid hazards.

## systems

- **Tick model**: ~90 ms logic ticks; one cell per move;
  boulders may fall multiple cells per tick.
- **Terrain**: `#` wall, `.` dirt (player digs, becomes
  floor), `+` closed door, floor. Enemies cannot enter
  dirt or closed doors.
- **Boulders**: fall while the cell below is free (floor
  only — dirt/walls/doors block); crush enemies and player
  in each landing cell; can be pushed one cell horizontally
  when supported and the far cell is free.
- **Pickups**: gems +50 on overlap; key opens ALL doors
  (terrain door→floor) and arms the exit.
- **Exit**: stepping on ▼ completes the level; requires
  key when the level has doors.
- **Enemies**: Butterfly (horizontal bias), Fish (vertical
  bias), Slime (half-speed wander); all drift toward the
  player within 7 cells; contact kills the player.
- **Lives**: 3; death reloads the current cave preserving
  score; clearing cave 6 wins.
- **Presentation**: top-down canvas, per-tile shading,
  HUD (level/score/lives/gems), toast messages.
