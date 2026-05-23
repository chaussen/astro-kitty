export function spawnParticles(world, x, y, color, count, speed, life = 30) {
  if (world.particles.length > 250) return;
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = speed * (0.4 + Math.random() * 0.9);
    world.particles.push({
      x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
      life: life + Math.random() * 10, maxLife: life + Math.random() * 10,
      color, size: 2 + Math.random() * 3, gravity: 0.15,
    });
  }
}

export function updateParticles(world) {
  for (const pt of world.particles) {
    pt.vy += pt.gravity || 0.15;
    pt.x += pt.vx; pt.y += pt.vy; pt.life--;
  }
  world.particles = world.particles.filter(p => p.life > 0);
}
