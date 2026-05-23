import { Pickups } from '../engine/registry.js';
import { beep } from '../engine/audio.js';
import { spawnParticles } from '../engine/particles.js';

Pickups.register('feather', {
  dropChance: 0.05,
  glowColor: '#ff80c0',

  apply(pk, world) {
    const c = world.player;
    c.powerup = 'feather'; c.powerupTime = 300;
    spawnParticles(world, pk.x, pk.y, '#ff80c0', 16, 2.8, 32);
    beep(1200, 0.1, 'triangle', 0.05);
    setTimeout(() => beep(900, 0.08, 'triangle', 0.05), 80);
  },

  renderBody(ctx, pk) {
    ctx.save();
    ctx.rotate(-0.5 + Math.sin(pk.anim * 0.06) * 0.18);
    ctx.strokeStyle = '#a06040';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-7, 7); ctx.lineTo(2, -3);
    ctx.stroke();
    const fcolors = ['#ff80c0', '#ffc080', '#80d0ff'];
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = fcolors[i];
      ctx.save();
      ctx.translate(2, -3);
      ctx.rotate((i - 1) * 0.5);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(2, -3, 3, -7, 1, -9);
      ctx.bezierCurveTo(-1, -7, -2, -3, 0, 0);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  },
});
