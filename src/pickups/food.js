import { Pickups } from '../engine/registry.js';
import { beep } from '../engine/audio.js';
import { spawnParticles } from '../engine/particles.js';

Pickups.register('food', {
  dropChance: 0.25,
  glowColor: '#ff8090',

  apply(pk, world) {
    const c = world.player;
    if (c.hp < c.maxHp) c.hp++;
    world.score += 10;
    spawnParticles(world, pk.x, pk.y, '#ff7080', 12, 2.2, 28);
    beep(800, 0.08, 'triangle', 0.045);
    setTimeout(() => beep(1100, 0.08, 'triangle', 0.045), 60);
  },

  renderBody(ctx) {
    ctx.fillStyle = '#5c84c8';
    ctx.beginPath();
    ctx.ellipse(0, 4, 9, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7099d8';
    ctx.beginPath();
    ctx.moveTo(-9, 4);
    ctx.quadraticCurveTo(-8, -1, 0, -1);
    ctx.quadraticCurveTo(8, -1, 9, 4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#3a5a90';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#c87830';
    ctx.beginPath();
    ctx.arc(-3, -2, 2.4, 0, Math.PI * 2);
    ctx.arc(3, -2, 2.4, 0, Math.PI * 2);
    ctx.arc(0, -4, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8a050';
    ctx.beginPath();
    ctx.arc(-3, -3, 0.8, 0, Math.PI * 2);
    ctx.arc(0, -5, 0.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffb090';
    ctx.beginPath();
    ctx.ellipse(0, -6.5, 2.5, 1.3, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(1.5, -6.5); ctx.lineTo(3.2, -7.5); ctx.lineTo(3.2, -5.5);
    ctx.fill();
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(-1.5, -7, 0.4, 0, Math.PI * 2);
    ctx.fill();
  },
});
