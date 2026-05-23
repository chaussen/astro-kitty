import { Pickups } from '../engine/registry.js';
import { beep } from '../engine/audio.js';
import { spawnParticles } from '../engine/particles.js';

Pickups.register('laser', {
  dropChance: 0.05,
  glowColor: '#ff4040',

  apply(pk, world) {
    const c = world.player;
    c.powerup = 'laser'; c.powerupTime = 300;
    spawnParticles(world, pk.x, pk.y, '#ff4040', 16, 2.8, 32);
    beep(1000, 0.08, 'square', 0.045);
    setTimeout(() => beep(1400, 0.08, 'square', 0.045), 60);
  },

  renderBody(ctx, pk) {
    ctx.save();
    ctx.rotate(-0.4 + Math.sin(pk.anim * 0.05) * 0.15);
    ctx.fillStyle = '#404040';
    ctx.fillRect(-7, -2, 12, 4);
    ctx.fillStyle = '#606060';
    ctx.fillRect(-7, -2, 12, 1);
    ctx.fillStyle = '#ff2040';
    ctx.beginPath();
    ctx.arc(5, 0, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ff4060';
    ctx.lineWidth = 1.2;
    ctx.globalAlpha = 0.7;
    ctx.beginPath();
    ctx.moveTo(6, 0); ctx.lineTo(13, 0);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#ff4060';
    ctx.beginPath();
    ctx.arc(13 + Math.sin(pk.anim * 0.15) * 1.5, 0, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  },
});
