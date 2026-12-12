# Content Catalog

## content

- **Name**: Gem Burrow Digger.
- **Type**: Gem Burrow Digger clone demo.
- **Core loop** (per game-overview doc): push boulders onto
  gems/enemies while avoiding hazards.

## Implemented in this build (all invented)

- **6 caves**: 11–13×10 tile maps with dirt, walls, rocks,
  gems, enemies, exits; finale has key + locked doors.
- **Terrain**: wall (indestructible), dirt (diggable by
  player only), closed door, floor.
- **Entities**: boulders, gems (+50), key, exit (▼),
  enemies Butterfly/Fish/Slime (+1000 crushed).
- **Rules**: boulders fall when unsupported and crush
  entities in their path; player pushes supported boulders
  horizontally; enemies chase greedily when near; player
  has 3 lives; death reloads the cave.
- **Scoring**: gem 50, crush 1000, level-clear bonus.
