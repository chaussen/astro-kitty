import { Pickups } from '../engine/registry.js';
import { beep } from '../engine/audio.js';
import { spawnParticles } from '../engine/particles.js';

Pickups.register('catnip', {
  dropChance: 0.06,
  glowColor: '#b070ff',

  apply(pk, world) {
    const c = world.player;
    c.powerup = 'catnip'; c.powerupTime = 300;
    c.invuln = Math.max(c.invuln, 300);
    spawnParticles(world, pk.x, pk.y, '#b070ff', 16, 2.8, 32);
    beep(600, 0.08, 'triangle', 0.05);
    setTimeout(() => beep(900, 0.08, 'triangle', 0.05), 70);
    setTimeout(() => beep(1200, 0.1, 'triangle', 0.05), 140);
  },

  renderBody(ctx, pk) {
    ctx.save();
    ctx.rotate(Math.sin(pk.anim * 0.07) * 0.2);
    ctx.fillStyle = '#9050d0';
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a868e0';
    ctx.beginPath();
    ctx.ellipse(4, -1, 4, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9050d0';
    ctx.beginPath();
    ctx.arc(3, -4, 1.6, 0, Math.PI * 2);
    ctx.arc(6, -4, 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffb0ff';
    ctx.beginPath();
    ctx.arc(3, -4, 0.8, 0, Math.PI * 2);
    ctx.arc(6, -4, 0.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(6, -1, 0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff60a0';
    ctx.beginPath();
    ctx.arc(8, 0, 0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7040b0';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.quadraticCurveTo(-10, -3, -8, -6);
    ctx.stroke();
    ctx.restore();
    for (let i = 0; i < 3; i++) {
      const a = pk.anim * 0.05 + (i / 3) * Math.PI * 2;
      ctx.fillStyle = '#d0a0ff';
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 9, Math.sin(a) * 9, 1, 0, Math.PI * 2);
      ctx.fill();
    }
  },
});
