# Deep Terror

Puzzle game inspired by HP Lovecraft mythology. The player is a summoner who invokes creatures by solving connection puzzles.

![Deep Terror Screenshots](screens/DT-3-Screens.jpg)

## Play

```bash
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

For mobile testing on the same network:
```bash
npm run dev -- --host
```

## Game Mechanics

- Each hexagonal node displays stripes indicating how many connections it needs
- Drag from one node to another to create a connection
- Lines cannot cross each other
- Complete all nodes to solve the puzzle and advance to the next level

## Tech Stack

- **Vite** - Build tool and dev server
- **TypeScript** - Type-safe game logic
- **HTML5 Canvas** - Rendering engine
- **Vanilla JS** - No frameworks

## Project Structure

```
src/
├── main.ts                 # Entry point, game loop, input handling
├── styles.css              # UI styling
├── game/
│   ├── types.ts            # Type definitions
│   ├── Node.ts             # Node class (position, connections)
│   ├── Connection.ts       # Connection between nodes
│   ├── Puzzle.ts           # Puzzle state, validation, undo
│   └── levels.ts           # Level definitions
├── renderer/
│   ├── Canvas.ts           # Canvas setup, coordinate conversion
│   └── PuzzleRenderer.ts   # Draw nodes, connections, animations
└── utils/
    └── geometry.ts         # Line intersection, hexagon math
```

## Features Implemented

- [x] Core puzzle engine with connection logic
- [x] Line intersection detection (prevents crossing)
- [x] Drag-and-drop interaction
- [x] Node scaling animation on drag
- [x] Hexagon rotation animation on completion
- [x] Undo system with full history
- [x] Progress bar showing level completion
- [x] 3 puzzle levels
- [x] Touch support for mobile
- [x] Responsive canvas sizing

## Next Steps

### Visual Polish
- [ ] Title screen with "DEEP TERROR" logo
- [ ] Creature card reveal after completing puzzles
- [ ] Background decorative patterns (occult geometry)
- [ ] Particle effects on connections
- [ ] Win celebration animation

### Gameplay
- [ ] More puzzle levels (10-20 total)
- [ ] Difficulty progression
- [ ] Star rating system (moves, time)
- [ ] Hint system

### Audio
- [ ] Ambient background music
- [ ] Sound effects (connect, complete, error)

### Persistence
- [ ] Save progress to localStorage
- [ ] Level select screen

### Polish
- [ ] Loading screen
- [ ] Transitions between screens
- [ ] Settings menu (sound, reset progress)

## Original Design

The game recreates an iOS puzzle game with a dark aesthetic featuring cyan/teal monochromatic line art on black background, inspired by Lovecraftian and occult imagery.
