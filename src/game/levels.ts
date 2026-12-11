import { LevelDef } from './types';

export const LEVELS: LevelDef[] = [
  // LEVELS 1–5: Effortless Wins (10–20s each, instant dopamine)
  {
    id: 1,
    name: 'First Roll',
    parShots: 1,
    maxShots: 4,
    boardSize: [10, 14],
    start: [0, 0.6, 4.5],
    goal: [0, 0.1, -4.5],
    hintImpulse: [0, -13]
  },
  {
    id: 2,
    name: 'Glass Breaker',
    parShots: 1,
    maxShots: 4,
    boardSize: [10, 14],
    start: [0, 0.6, 4.8],
    goal: [0, 0.1, -4.8],
    hintImpulse: [0, -16],
    glass: [
      { pos: [-1.1, 0.7, 0], size: [1.0, 1.4, 0.6] },
      { pos: [0, 0.7, 0], size: [1.0, 1.4, 0.6] },
      { pos: [1.1, 0.7, 0], size: [1.0, 1.4, 0.6] }
    ]
  },
  {
    id: 3,
    name: 'Bumper Bank',
    parShots: 1,
    maxShots: 4,
    boardSize: [12, 14],
    start: [-3.2, 0.6, 4.5],
    goal: [3.2, 0.1, -4.5],
    hintImpulse: [8.5, -13],
    walls: [
      { pos: [0, 0.7, 0], size: [1.2, 1.4, 5.2] }
    ],
    bumpers: [
      { pos: [3.5, 0.7, 1.5], radius: 0.9, strength: 1.45 }
    ]
  },
  {
    id: 4,
    name: 'Pinball Alley',
    parShots: 1,
    maxShots: 4,
    boardSize: [12, 16],
    start: [0, 0.6, 5.8],
    goal: [0, 0.1, -5.8],
    hintImpulse: [4.8, -15],
    bumpers: [
      { pos: [0, 0.7, 1.2], radius: 0.95, strength: 1.4 },
      { pos: [-2.4, 0.7, -1.6], radius: 0.85, strength: 1.4 },
      { pos: [2.4, 0.7, -1.6], radius: 0.85, strength: 1.4 }
    ]
  },
  {
    id: 5,
    name: 'Corner Ricochet',
    parShots: 2,
    maxShots: 5,
    boardSize: [12, 14],
    start: [-3.8, 0.6, 4.8],
    goal: [-3.8, 0.1, -4.8],
    hintImpulse: [13, -6.5],
    walls: [
      { pos: [-2.0, 0.7, 0], size: [7.5, 1.4, 1.0] }
    ],
    bumpers: [
      { pos: [4.2, 0.7, 0], radius: 0.9, strength: 1.5 }
    ]
  },

  // LEVELS 6–10: Magnets, Glass Walls & Moving Platforms
  {
    id: 6,
    name: 'Magnetic Pull',
    parShots: 1,
    maxShots: 4,
    boardSize: [12, 16],
    start: [-3.5, 0.6, 5.5],
    goal: [3.5, 0.1, -5.5],
    hintImpulse: [2.5, -14],
    walls: [
      { pos: [0, 0.7, 1.0], size: [1.0, 1.4, 5.5] }
    ],
    magnets: [
      { pos: [2.8, 0.6, -2.5], radius: 4.5, strength: 16 }
    ]
  },
  {
    id: 7,
    name: 'Shatter Fortress',
    parShots: 2,
    maxShots: 5,
    boardSize: [12, 16],
    start: [0, 0.6, 6.0],
    goal: [0, 0.1, -5.5],
    hintImpulse: [0, -18],
    glass: [
      { pos: [-1.2, 0.7, 1.5], size: [1.1, 1.4, 0.7] },
      { pos: [0, 0.7, 1.5], size: [1.1, 1.4, 0.7] },
      { pos: [1.2, 0.7, 1.5], size: [1.1, 1.4, 0.7] },
      { pos: [-0.6, 0.7, -1.8], size: [1.1, 1.4, 0.7] },
      { pos: [0.6, 0.7, -1.8], size: [1.1, 1.4, 0.7] }
    ],
    walls: [
      { pos: [-3.5, 0.7, 1.5], size: [3.0, 1.4, 0.8] },
      { pos: [3.5, 0.7, 1.5], size: [3.0, 1.4, 0.8] }
    ]
  },
  {
    id: 8,
    name: 'Timing Gate',
    parShots: 1,
    maxShots: 5,
    boardSize: [12, 16],
    start: [0, 0.6, 5.8],
    goal: [0, 0.1, -5.8],
    hintImpulse: [0, -15],
    movers: [
      { start: [-3.6, 0.7, 0], end: [3.6, 0.7, 0], size: [3.2, 1.4, 0.9], speed: 1.6 }
    ]
  },
  {
    id: 9,
    name: 'Repulsor Field',
    parShots: 2,
    maxShots: 5,
    boardSize: [12, 16],
    start: [0, 0.6, 5.8],
    goal: [0, 0.1, -5.8],
    hintImpulse: [5.5, -15],
    magnets: [
      { pos: [0, 0.6, 0], radius: 4.0, strength: -18 }
    ],
    bumpers: [
      { pos: [4.2, 0.7, -1.5], radius: 0.85, strength: 1.45 },
      { pos: [-4.2, 0.7, -1.5], radius: 0.85, strength: 1.45 }
    ]
  },
  {
    id: 10,
    name: 'Crystal Slalom',
    parShots: 2,
    maxShots: 5,
    boardSize: [14, 16],
    start: [-4.5, 0.6, 5.5],
    goal: [4.5, 0.1, -5.5],
    hintImpulse: [11, -9],
    walls: [
      { pos: [-1.5, 0.7, 2.0], size: [6.0, 1.4, 0.9] },
      { pos: [1.5, 0.7, -2.0], size: [6.0, 1.4, 0.9] }
    ],
    glass: [
      { pos: [3.2, 0.7, 2.0], size: [1.6, 1.4, 0.8] },
      { pos: [-3.2, 0.7, -2.0], size: [1.6, 1.4, 0.8] }
    ]
  },

  // LEVELS 11–15: Portals, Anti-Gravity Zones & Bounce Pads
  {
    id: 11,
    name: 'Portal Leap',
    parShots: 1,
    maxShots: 4,
    boardSize: [12, 16],
    start: [0, 0.6, 5.5],
    goal: [0, 0.1, -5.5],
    hintImpulse: [0, -13],
    walls: [
      { pos: [0, 0.7, 0], size: [11.6, 1.4, 1.0] }
    ],
    portals: [
      { entry: [0, 0.5, 2.2], exit: [0, 0.5, -2.2], color: 0xa855f7 }
    ]
  },
  {
    id: 12,
    name: 'Turbo Boost',
    parShots: 1,
    maxShots: 5,
    boardSize: [12, 18],
    start: [0, 0.6, 7.0],
    goal: [0, 0.1, -7.0],
    hintImpulse: [0, -11],
    bouncePads: [
      { pos: [0, 0.12, 2.5], size: [2.6, 0.2, 2.6], boost: [0, 0, -16] }
    ],
    glass: [
      { pos: [0, 0.7, -2.5], size: [2.2, 1.4, 0.8] }
    ]
  },
  {
    id: 13,
    name: 'Zero-G Drift',
    parShots: 2,
    maxShots: 5,
    boardSize: [12, 16],
    start: [-3.5, 0.6, 5.5],
    goal: [3.5, 0.1, -5.5],
    hintImpulse: [7, -12],
    antiGrav: [
      { pos: [0, 1.0, 0], size: [6.0, 2.2, 6.0], liftForce: 10.5 }
    ],
    bumpers: [
      { pos: [-2.0, 0.7, -3.2], radius: 0.8, strength: 1.5 },
      { pos: [2.0, 0.7, 3.2], radius: 0.8, strength: 1.5 }
    ]
  },
  {
    id: 14,
    name: 'Twin Portals',
    parShots: 2,
    maxShots: 5,
    boardSize: [14, 16],
    start: [-4.5, 0.6, 5.5],
    goal: [4.5, 0.1, -5.5],
    hintImpulse: [0, -13],
    walls: [
      { pos: [0, 0.7, 0], size: [1.0, 1.4, 15.6] }
    ],
    portals: [
      { entry: [-4.5, 0.5, -2.5], exit: [4.5, 0.5, 3.5], color: 0x22d3ee }
    ],
    movers: [
      { start: [2.0, 0.7, -1.0], end: [5.5, 0.7, -1.0], size: [2.4, 1.4, 0.8], speed: 1.9 }
    ]
  },
  {
    id: 15,
    name: 'Gravity Slingshot',
    parShots: 2,
    maxShots: 5,
    boardSize: [14, 16],
    start: [0, 0.6, 6.0],
    goal: [0, 0.1, -6.0],
    hintImpulse: [8.5, -13],
    walls: [
      { pos: [0, 0.7, 0], size: [5.0, 1.4, 1.2] }
    ],
    magnets: [
      { pos: [4.5, 0.6, -2.2], radius: 4.5, strength: 18 },
      { pos: [-4.5, 0.6, -2.2], radius: 4.5, strength: 18 }
    ]
  },

  // LEVELS 16–20: Master Combinations & Bonus Stages
  {
    id: 16,
    name: 'Glass Portal Run',
    parShots: 2,
    maxShots: 5,
    boardSize: [14, 16],
    start: [-4.2, 0.6, 5.8],
    goal: [4.2, 0.1, -5.8],
    hintImpulse: [0, -16],
    walls: [
      { pos: [0, 0.7, 0], size: [1.0, 1.4, 15.6] }
    ],
    glass: [
      { pos: [-4.2, 0.7, 1.5], size: [2.4, 1.4, 0.8] },
      { pos: [4.2, 0.7, -2.0], size: [2.4, 1.4, 0.8] }
    ],
    portals: [
      { entry: [-4.2, 0.5, -3.5], exit: [4.2, 0.5, 3.8], color: 0xf472b6 }
    ],
    bouncePads: [
      { pos: [4.2, 0.12, 1.2], size: [2.2, 0.2, 2.2], boost: [0, 0, -14] }
    ]
  },
  {
    id: 17,
    name: 'Pinball Reactor',
    parShots: 2,
    maxShots: 6,
    boardSize: [14, 18],
    start: [0, 0.6, 6.8],
    goal: [0, 0.1, -6.8],
    hintImpulse: [6.2, -16],
    bumpers: [
      { pos: [0, 0.7, 2.2], radius: 1.0, strength: 1.6 },
      { pos: [-3.2, 0.7, -0.5], radius: 0.9, strength: 1.6 },
      { pos: [3.2, 0.7, -0.5], radius: 0.9, strength: 1.6 },
      { pos: [0, 0.7, -3.2], radius: 0.85, strength: 1.5 }
    ],
    movers: [
      { start: [-3.8, 0.7, 4.2], end: [3.8, 0.7, 4.2], size: [2.8, 1.4, 0.8], speed: 2.1 }
    ]
  },
  {
    id: 18,
    name: 'Magnetic Maze',
    parShots: 2,
    maxShots: 6,
    boardSize: [14, 18],
    start: [-4.8, 0.6, 6.8],
    goal: [4.8, 0.1, -6.8],
    hintImpulse: [12, -10],
    walls: [
      { pos: [-1.5, 0.7, 2.8], size: [7.5, 1.4, 0.9] },
      { pos: [1.5, 0.7, -2.8], size: [7.5, 1.4, 0.9] }
    ],
    magnets: [
      { pos: [4.8, 0.6, 2.8], radius: 4.2, strength: 16 },
      { pos: [-4.8, 0.6, -2.8], radius: 4.2, strength: 16 }
    ],
    glass: [
      { pos: [0, 0.7, 0], size: [2.5, 1.4, 0.8] }
    ]
  },
  {
    id: 19,
    name: 'Quantum Gauntlet',
    parShots: 3,
    maxShots: 6,
    boardSize: [14, 18],
    start: [0, 0.6, 7.0],
    goal: [0, 0.1, -7.0],
    hintImpulse: [-6.5, -14],
    walls: [
      { pos: [0, 0.7, 1.0], size: [13.6, 1.4, 0.9] }
    ],
    portals: [
      { entry: [-4.2, 0.5, 3.2], exit: [4.2, 0.5, -1.5], color: 0x38bdf8 }
    ],
    antiGrav: [
      { pos: [0, 1.0, -4.0], size: [7.0, 2.0, 3.5], liftForce: 9.8 }
    ],
    movers: [
      { start: [-3.5, 0.7, -4.5], end: [3.5, 0.7, -4.5], size: [3.0, 1.4, 0.8], speed: 2.3 }
    ]
  },
  {
    id: 20,
    name: 'Grand Finale',
    parShots: 3,
    maxShots: 6,
    boardSize: [16, 18],
    start: [-5.2, 0.6, 6.8],
    goal: [5.2, 0.1, -6.8],
    hintImpulse: [8.5, -15],
    walls: [
      { pos: [0, 0.7, 2.0], size: [1.0, 1.4, 9.0] },
      { pos: [0, 0.7, -5.0], size: [6.0, 1.4, 0.9] }
    ],
    glass: [
      { pos: [-2.8, 0.7, 0], size: [2.2, 1.4, 0.8] },
      { pos: [5.2, 0.7, -3.5], size: [2.4, 1.4, 0.8] }
    ],
    portals: [
      { entry: [-5.0, 0.5, -5.5], exit: [5.0, 0.5, 5.0], color: 0xfbbf24 }
    ],
    bumpers: [
      { pos: [2.8, 0.7, 0.5], radius: 0.95, strength: 1.65 }
    ],
    bouncePads: [
      { pos: [5.2, 0.12, 1.2], size: [2.4, 0.2, 2.4], boost: [0, 0, -15] }
    ],
    magnets: [
      { pos: [5.2, 0.6, -6.8], radius: 3.2, strength: 12 }
    ]
  }
];
