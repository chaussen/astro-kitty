import { Pickups } from './registry.js';

export function maybeDropPickup(world, x, y) {
  const r = Math.random();
  let cum = 0;
  for (const desc of Pickups.all()) {
    cum += (desc.dropChance || 0);
    if (r < cum) {
      world.pickups.push({
        type: desc.id, x, y,
        vx: (Math.random() - 0.5) * 2, vy: -2.5,
        life: 480, bob: 0, anim: Math.random() * 100, landed: false,
      });
      return;
    }
  }
}

export function dropBossLoot(world, x, y) {
  for (let i = 0; i < 3; i++) {
    world.pickups.push({
      type: 'food', x: x + (i - 1) * 22, y,
      vx: (i - 1) * 2.2, vy: -4 - Math.random(),
      life: 700, bob: 0, anim: i * 30, landed: false,
    });
  }
  const ptypes = ['catnip', 'laser', 'feather'];
  world.pickups.push({
    type: ptypes[Math.floor(Math.random() * 3)], x, y: y - 10,
    vx: (Math.random() - 0.5) * 1.5, vy: -5.5,
    life: 700, bob: 0, anim: 0, landed: false,
  });
}
