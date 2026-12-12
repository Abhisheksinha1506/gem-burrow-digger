'use strict';
// genre-standard Gem Burrow Digger per the audit docs: push boulders onto
// gems/enemies while avoiding hazards.
const DATA = {
  // legend: # wall, . dirt, space floor, o boulder, * gem, = key,
  // + closed door, - open exit, B butterfly, F fish, S slime, @ player
  levels: [
    [
      "###########",
      "#..*...o..#",
      "#.@*..o...#",
      "#..o..*...#",
      "#....*..*.#",
      "#..B..o.*.#",
      "#..*..F...#",
      "#...o.....#",
      "#.*....-*.#",
      "###########",
    ],
    [
      "###########",
      "#o..*..B..#",
      "#.@...o...#",
      "#.*.o..*..#",
      "#..*...F..#",
      "#..B...o..#",
      "#.*...*...#",
      "#....o.*..#",
      "#.*..S.-*.#",
      "###########",
    ],
    [
      "###########",
      "#..o..*..o#",
      "#..@..B...#",
      "#.*.o..*.o#",
      "#..*..F.*.#",
      "#..o...o..#",
      "#..*..S.*.#",
      "#..B..o.*.#",
      "#.*..*-.*.#",
      "###########",
    ],
    [
      "###########",
      "#o.*..o.*.#",
      "#..@.B....#",
      "#.*.o..o.*#",
      "#..*..F.*.#",
      "#..o...o..#",
      "#..S..*..o#",
      "#.*..B..*.#",
      "#..o..*-.*#",
      "###########",
    ],
    [
      "#############",
      "#..o....*..o#",
      "#..@..B.*...#",
      "#.*.o..o..*.#",
      "#..*..F..o..#",
      "#..o....*..o#",
      "#..S..o..*..#",
      "#.*..B..o.*.#",
      "#..*..*-.*..#",
      "#############",
    ],
    [
      "###########",
      "#..*..=..o#",
      "#..@.....o#",
      "#..*..o.-.#",
      "#....*..+.#",
      "#..o..*..o#",
      "#..B...F..#",
      "#..*..o.*.#",
      "#..-..*...#",
      "###########",
    ],
  ],

  enemies: {
    B: { name: 'Butterfly', speed: 1, score: 1000, color: '#ff80ab', ai: 'flutter' },
    F: { name: 'Fish',     speed: 1, score: 1000, color: '#4fc3f7', ai: 'swim' },
    S: { name: 'Slime',    speed: 1, score: 1000, color: '#aed581', ai: 'slime' },
  },
  scores: { gem: 50, rock: 20, levelBonus: 1000, deathPenalty: 0 },
  physics: {
    tickMs: 90,          // game tick (~11fps classic feel)
    maxFall: 3,          // cells per tick when unsupported
    rockMaxFall: 3,
  },
};
if (typeof module !== 'undefined') module.exports = DATA;
