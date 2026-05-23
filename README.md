# Astro Kitty 🐱

A casual mobile platform shooter where a calico kitty climbs an endless cosmos, scrapping space-rats and three rotating bosses with arcing yarn balls.

![Play time](https://img.shields.io/badge/session-30--120s-pink)
![Mobile](https://img.shields.io/badge/mobile-first-blue)
![Zero deps](https://img.shields.io/badge/dependencies-zero-green)

## Run it

Open `index.html` in any modern browser. No build step, no install, no server required.

For local development:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

Mobile testing: open the same URL on your phone over the same wifi network. (Or just copy `astro_kitty.html` to your phone and open it.)

## Controls

| Action | Touch | Keyboard |
|---|---|---|
| Move | ← / → buttons | Arrow keys or A/D |
| Jump (hold for higher) | Up button | Space, W, or Up |
| Throw yarn ball | Yarn icon | X, J, F, or Z |
| Retry after death | Tap anywhere | R or Enter |

## What's in the game

- **The cat.** 6 HP, 3-second invincibility after being hit, wraps around the edges of the screen.
- **Procedural platforms** that extend in both directions — you can fall and climb back.
- **Enemies.** Rats patrol platforms. Bats fly in sinusoidal patterns.
- **Three rotating bosses** with distinct archetypes — slow tank, fragile speedster, balanced ranged.
- **Pickups.** Catfood restores HP. Three cat-toy powerups (catnip mouse, laser pointer, feather wand) grant temporary abilities.

## Project status

The original game lives in **`astro_kitty.html`** as a single-file monolith. It is being transformed in a single pass into a modular plugin architecture so new bosses, enemies, and powerups can be added by dropping in a single file — without touching any engine code.

See **[`CLAUDE.md`](./CLAUDE.md)** for the full architecture spec, design tenets, and transformation plan.

## Doing the refactor with Claude Code

[Claude Code](https://docs.claude.com/en/docs/claude-code/overview) is Anthropic's CLI coding agent. It reads `CLAUDE.md` automatically at every session start, so you don't have to re-explain the project each time.

### Install

```bash
# macOS / Linux (recommended)
curl -fsSL https://claude.ai/install.sh | bash

# Windows: download the installer from https://claude.com/download
```

Authenticate by running `claude` once in any directory — a browser window opens for sign-in. Works with Claude Pro/Max subscriptions or an API key.

### Run the big-bang transformation

```bash
cd astro-kitty
claude
```

Suggested prompt:

> Read CLAUDE.md. Perform the full one-pass transformation described in the "The refactor — one pass" section. Convert `astro_kitty.html` into the target architecture: engine layer in `src/engine/`, plugin-style descriptors for every boss/enemy/pickup, attack patterns extracted into `src/patterns/`. Preserve gameplay exactly. When done, run the game and confirm it matches the original before committing.

Then review the diff, play the game, and commit if happy. If anything broke, revert or iterate.

## Adding new content (after the refactor)

### A new boss

1. Create `src/bosses/your-boss-name.js`:
   ```js
   import { Bosses } from '../engine/registry.js';
   import { chargeHorizontal, spreadShot } from '../patterns/_index.js';

   Bosses.register('snow-leopard', {
     name: 'SNOW LEOPARD',
     archetype: 'speedster',
     size: { w: 54, h: 40 },
     baseHp: 16,
     spawn(world)  { /* ... */ },
     update(self, world) { /* state machine */ },
     render(ctx, self)   { /* drawing */ },
     attackPatterns: [
       chargeHorizontal({ speed: 4.5, duration: 60 }),
       spreadShot({ count: 5, spread: 0.4 }),
     ],
   });
   ```
2. Add one import line to `src/bosses/_index.js`.
3. Done. The boss enters the rotation automatically.

### A new enemy

Same shape, in `src/enemies/`, registered to `Enemies`.

### A new pickup

Same shape, in `src/pickups/`, registered to `Pickups`. Set the drop chance in the descriptor.

### A new attack pattern

In `src/patterns/`, export a factory function returning a composable behavior. Reference it in any boss's `attackPatterns` array.

## Design philosophy

Every change is filtered through these questions:

1. Can a player understand the mechanic in 3 seconds without instructions?
2. Is a single session 30–120 seconds?
3. Does it work on a 360px-wide phone screen in portrait?
4. Is the input scheme touch-friendly?
5. Are all visuals canvas-drawn and all audio procedural?

If any answer is "no," it doesn't belong (without a strong reason).

## Repository layout (target)

```
astro-kitty/
├── CLAUDE.md              # project context for Claude Code
├── README.md              # this file
├── .gitignore
├── index.html             # thin shell, loads src/main.js as a module
├── astro_kitty.html       # original monolith, archived for reference
└── src/
    ├── engine/            # core loop, input, audio, render, registry, platforms
    ├── entities/          # player
    ├── enemies/           # rat, bat, ...
    ├── bosses/            # king-rat, bat-lord, dogo, ...
    ├── pickups/           # food, catnip, laser, feather, ...
    ├── patterns/          # reusable attack primitives
    └── main.js            # bootstrap
```

## Credits

Built iteratively in conversation with Claude. The cat is named after every cat anyone has ever loved.

## License

(Pick one and put it here.)
