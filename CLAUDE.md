# Astro Kitty — Project Guide for Claude Code

## Working conventions

- **Branch**: Always commit and push directly to `main`. Never create feature branches.

## What this is

A self-contained, mobile-first casual game: a kitty platform shooter with endless procedural levels and rotating bosses. Originally developed as a single HTML file (`astro_kitty.html`), now being transformed into a modular plugin-style architecture so new bosses, enemies, pickups, and attack patterns can be added without touching core engine code.

This is a personal side project. Do the full transformation in one pass — no phasing.

---

## Core constraints (DO NOT VIOLATE)

These come from the original design brief. Treat them as hard requirements.

1. **Zero friction.** First interaction (tap/click/key) controls gameplay. No mandatory instruction screen, no tutorial, no login.
2. **One screen, one core mechanic.** Entire game fits on a phone screen in portrait orientation. No modal dialogs. Death → "tap to retry" overlay, one tap restarts instantly.
3. **Casual session length: 30–120 seconds.** Low time commitment, not low creativity.
4. **No external assets.** All visuals are canvas-drawn from primitives. All audio is procedural (`AudioContext` oscillators). No image files, no audio files, no sprite sheets, no third-party libraries.
5. **Touch AND desktop.** Every input must work via touch, mouse, and keyboard.
6. **No trackers, no ads, no network calls.** Fully offline-capable.
7. **Immediate feedback for every action.** Visual or audio response within one frame.
8. **No build step required.** Project must run by opening `index.html` directly in a browser. Native ES modules only.

---

## Game-design tenets we've settled on

These are decisions made through iteration and playtesting. Don't change them without asking.

- **No fall death.** The cat can fall back to the original ground and climb up again. The camera follows both up and down, but never looks below the original ground line.
- **Score = max altitude reached.** Monotonically increasing; never decreases when the cat falls.
- **Bosses rotate.** Currently three: King Rat (slow tank), Bat Lord (fragile speedster), Boss Dogo (balanced ranged). Boss type cycles with `bossesDefeated % bossCount`. Difficulty multiplier `mult = 1 + bossesDefeated * 0.3` scales HP.
- **Boss arena design rule.** When a boss spawns, the world inside the arena must give the player high-ground platforms to use. Players should NEVER be forced to fight at the boss's altitude — that creates impossible difficulty.
- **Boss balance rule.** Size, speed, and HP are tradeoffs. Big slow boss → high HP. Small fast boss → low HP. Never big + fast + high-HP.
- **Boss attacks must be dodgeable.** Every attack pattern needs a telegraph window (~30+ frames of visible windup) and gaps in any projectile spread.
- **Boss death cleanup.** Wide arena floor must be removed (otherwise creates a stranded mid-air wall). Other arena platforms demote to permanent. A landing platform spawns under the cat so it doesn't fall into the void.

### Player tuning (current values — preserve exactly)

- Starting HP: 6 (max 6)
- Hit invincibility: 180 frames (~3 seconds)
- Move accel: 0.6, max speed: 4, friction: 0.82
- Jump velocity: -12, gravity: 0.45, variable jump cutoff: vy < -5
- Shoot cooldown: 12 frames (4 frames with laser powerup)
- Wraps horizontally (left edge → right edge)

### Yarn ball (cat's projectile)

- `vx = ±7`, `vy = -2`, `gravity = 0.22`, `life = 80`, `radius = 4`
- Arcing trajectory lets the cat shoot down at bosses from high-ground platforms.

### Drop rates per kill

- Catfood: 25% (restores 1 HP)
- Catnip mouse: 6% (5s invincibility + aura)
- Laser pointer: 5% (5s rapid fire)
- Feather wand: 5% (5s triple-spread shot)
- Boss death: 3 guaranteed catfood + 1 random powerup

### Powerup duration

- All powerups: 300 frames (~5 seconds)

---

## Current architecture (the starting point)

Single 1587-line HTML file (`astro_kitty.html`). Six separate `if (type === '…')` dispatch chains — every entity type (boss, enemy, pickup) is described in three places (spawn, update, render) that all have to be kept in sync. No registry, no shared attack primitives, no entity interface. Shared concepts (state machines, telegraph→strike→recover patterns, gravity, floor collision) are reimplemented inline in each boss.

This is what's being transformed away.

---

## Target architecture (the goal)

### Plugin model

Every entity type is a self-contained descriptor object registered with a central registry. The core engine knows nothing about specific types — it iterates the registries.

```js
// src/bosses/kingrat.js
import { Bosses } from '../engine/registry.js';
import { chargeHorizontal, jumpSlam } from '../patterns/_index.js';

Bosses.register('kingrat', {
  name: 'KING RAT',
  archetype: 'tank',
  size: { w: 58, h: 38 },
  baseHp: 22,
  spawn(world)  { /* setup */ },
  update(self, world) { /* state machine */ },
  render(ctx, self)   { /* drawing */ },
  attackPatterns: [
    chargeHorizontal({ speed: 2.5, duration: 90 }),
    jumpSlam({ jumpVy: -11, shockwaveCount: 2 }),
  ],
});
```

### File layout

```
astro-kitty/
├── CLAUDE.md
├── README.md
├── .gitignore
├── index.html              # thin shell: <canvas> + <script type="module" src="src/main.js">
├── astro_kitty.html        # archived original, kept for reference
└── src/
    ├── engine/
    │   ├── core.js         # game state, loop, camera
    │   ├── input.js        # touch/mouse/keyboard handlers + on-screen buttons
    │   ├── audio.js        # beep() helper
    │   ├── render.js       # render pipeline (background, world, HUD)
    │   ├── registry.js     # Bosses, Enemies, Pickups, Patterns registries
    │   ├── platforms.js    # procedural platform generation (up + down)
    │   └── particles.js    # particle effects
    ├── entities/
    │   └── player.js       # the cat: physics, shoot, hurt, powerups
    ├── enemies/
    │   ├── _index.js       # imports every enemy file (side-effect registration)
    │   ├── rat.js
    │   └── bat.js
    ├── bosses/
    │   ├── _index.js
    │   ├── kingrat.js
    │   ├── batlord.js
    │   └── dogo.js
    ├── pickups/
    │   ├── _index.js
    │   ├── food.js
    │   ├── catnip.js
    │   ├── laser.js
    │   └── feather.js
    ├── patterns/           # reusable attack pattern primitives
    │   ├── _index.js
    │   ├── chargeHorizontal.js
    │   ├── jumpSlam.js
    │   ├── spreadShot.js
    │   ├── bombDrop.js
    │   └── divePass.js
    └── main.js             # bootstrap: imports _index files, initializes, runs loop
```

### Registry interface

```js
// src/engine/registry.js
function makeRegistry() {
  const m = new Map();
  return {
    register(id, descriptor) {
      if (m.has(id)) console.warn(`Registry: overwriting ${id}`);
      m.set(id, Object.freeze({ ...descriptor, id }));
    },
    get(id) { return m.get(id); },
    all() { return Array.from(m.values()); },
    pick(i) { const a = this.all(); return a[i % a.length]; },
  };
}

export const Bosses   = makeRegistry();
export const Enemies  = makeRegistry();
export const Pickups  = makeRegistry();
export const Patterns = makeRegistry();
```

### Conventions

- **ES modules everywhere.** Use `import`/`export`. Load via `<script type="module">`. Modern mobile browsers support this natively — no bundler needed.
- **Zero dependencies.** No npm packages, no CDN scripts.
- **Registry side-effect imports.** Plugin files register themselves on import. `_index.js` files exist solely to consolidate those imports.
- **Immutable descriptors.** Registry entries should be frozen after registration.
- **State on `world`.** Pass the `world` (game state object) explicitly to every update/render function. No globals beyond constants and registries.
- **Frame-based timing.** All durations expressed in frames (assuming 60fps target), not milliseconds.
- **No commented-out dead code.** Delete it; git remembers.

### The goal — adding a new boss should be:

1. Create `src/bosses/icekitty.js` with a registered descriptor.
2. Add one import line to `src/bosses/_index.js`.
3. The boss enters the rotation automatically.

Same shape for new enemies, pickups, and attack patterns.

---

## Anti-goals

Things to NOT do, even if they seem helpful:

- **No game-over modal.** Use the inline "tap to retry" overlay that already exists.
- **No tutorial screen.** Mechanic must be discoverable in under 3 seconds of play.
- **No save data beyond high score.** `localStorage` for `astroKittyHigh` only.
- **No analytics, telemetry, or remote calls.**
- **No framework.** No React, no Phaser, no game engine library. Vanilla canvas only.
- **No TypeScript.** Plain JavaScript. (If TS becomes desirable later, propose it explicitly.)
- **No CSS frameworks.** Inline `<style>` only, and keep it minimal.
- **No feature additions during the refactor.** Pure relocation + restructuring only. Tuning, new bosses, new mechanics all go in separate sessions afterward.

---

## The refactor — one pass

Transform `astro_kitty.html` into the target architecture above in a single session.

1. Create `index.html` shell that loads `src/main.js` as a module.
2. Build the engine layer in `src/engine/`: registry, audio, input, render, particles, platforms, plus core game state and the loop.
3. Move the cat to `src/entities/player.js`.
4. **Extract reusable attack primitives into `src/patterns/`.** Read the three boss update functions in the monolith and identify patterns that repeat with parameter variation — these become primitives. At minimum: `chargeHorizontal`, `jumpSlam`, `spreadShot`, `bombDrop`, `divePass`. Each pattern is a factory function returning `{ telegraph, execute, cooldown }` or similar — design the interface so it's composable.
5. Convert every typed entity into a registered descriptor:
   - **Enemies:** rat, bat → `src/enemies/`
   - **Pickups:** food, catnip, laser, feather → `src/pickups/`
   - **Bosses:** kingrat, batlord, dogo → `src/bosses/`, each composing 2–4 primitives from step 4
6. Wire `_index.js` files to consolidate imports. Wire `main.js` to bootstrap (import all `_index` files, init engine, start loop).
7. Run the game on both mobile (~360px width) and desktop. Verify gameplay matches `astro_kitty.html` exactly — same physics, same drop rates, same boss behavior, same visuals.
8. Archive `astro_kitty.html` (leave it in the repo, don't delete it). Commit the whole transformation as a single big-bang commit.

**Gameplay must remain identical.** Same tuning values, same look, same feel. If you find a bug while moving code, fix it and note it in the commit message — but don't change behavior on purpose.

---

## After the refactor

Future work in separate sessions. Examples of what becomes easy:

- **New boss** — drop a file in `src/bosses/`, compose from existing patterns, add one import line.
- **New attack pattern** — drop a file in `src/patterns/`, reference it in any boss's `attackPatterns` array.
- **New enemy** — same shape in `src/enemies/`.
- **New pickup/powerup** — same shape in `src/pickups/`.

Examples worth doing eventually:
- Snow Leopard boss (fast `chargeHorizontal` + a new `pounce` pattern that arcs toward the player)
- Flying Fish enemy (sinusoidal variant of bat)
- Tuna Can pickup (temporary "big cat" mode: size +50%, double damage)
- Every-5th-boss bonus stage where catfood rains and the cat just collects

---

## Working style preferences

- **Mobile is primary.** Always reason about a 360–400px-wide portrait screen first. Verify desktop after.
- **Preserve gameplay exactly during the refactor.** Don't tune values, don't fix unrelated bugs, don't reorganize beyond the spec. Notes for follow-up are fine — changes are not.
- **Ask before changing tenets.** If anything in this file seems wrong or conflicts with a "better" approach, surface the conflict before acting. The tenets came from real playtesting.
- **Run the game when done.** Open it, climb past a boss, take damage, pick up loot. Confirm parity with the original before declaring complete.
- **Commit messages in imperative mood.** ("Extract attack patterns into src/patterns/" not "Extracted...")
