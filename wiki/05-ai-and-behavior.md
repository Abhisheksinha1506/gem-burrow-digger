# AI & Behavior

## enemy AI (invented, genre-typical)

- Each enemy picks a direction each tick.
- Within 7 cells of the player and every 3rd tick, it
  greedily steps toward the player, preferring its signature
  axis: Butterfly horizontal-first, Fish vertical-first,
  Slime diagonal-then-axis at half speed.
- Otherwise it wanders with a rotating direction order.
- Enemies cannot enter walls, dirt, closed doors, or
  boulder-occupied cells; they CAN be crushed by falling
  boulders (+1000).
- Contact with the player costs a life (3 lives total).

No pathfinding or states — consistent with the simple
arena crawlers of the era.
