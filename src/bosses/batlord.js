import { Bosses } from '../engine/registry.js';
import { beep } from '../engine/audio.js';
import { spawnParticles } from '../engine/particles.js';
import { hurtPlayer } from '../entities/player.js';
import { bombDrop, divePass } from '../patterns/_index.js';

Bosses.register('batlord', {
  name: 'BAT LORD',
  size: { w: 52, h: 40 },
  baseHp: 12,
  attackPatterns: [
    bombDrop({ cooldown: 50, cooldownVariance: 20 }),
    divePass({ speed: 2, interval: 300 }),
  ],

  spawn(world) {
    const mult = 1 + world.bossesDefeated * 0.3;
    return {
      type: 'batlord', name: 'BAT LORD',
      x: world.W / 2, y: world.bossArenaTop + 80,
      vx: 2.2, vy: 0, w: 52, h: 40,
      hp: Math.floor(12 * mult), maxHp: Math.floor(12 * mult),
      state: 'fly', timer: 0, bombCD: 70, diveTimer: 200,
    };
  },

  update(self, world) {
    const { W } = world;
    const p = world.player;
    const bombP = this.attackPatterns.find(a => a.type === 'bombDrop');
    const diveP = this.attackPatterns.find(a => a.type === 'divePass');

    const baseY = world.bossArenaTop + (world.H * 0.4) + Math.sin(self.timer * 0.025) * (world.H * 0.25);
    self.y += (baseY - self.y) * 0.06;
    self.x += self.vx;
    if (self.x < self.w / 2) { self.x = self.w / 2; self.vx = Math.abs(self.vx); }
    if (self.x > W - self.w / 2) { self.x = W - self.w / 2; self.vx = -Math.abs(self.vx); }
    self.facing = self.vx > 0 ? 1 : -1;

    self.bombCD--;
    if (self.bombCD <= 0) {
      world.eBullets.push({ x: self.x, y: self.y + 25, vx: (Math.random() - 0.5) * 1.5, vy: 1, radius: 7, life: 200, color: '#b070ff', gravity: 0.18 });
      self.bombCD = bombP.cooldown + Math.random() * bombP.cooldownVariance;
      beep(180, 0.08, 'square', 0.04);
    }

    self.diveTimer--;
    if (self.diveTimer < 0) {
      self.vx = p.x > self.x ? diveP.speed : -diveP.speed;
      self.diveTimer = diveP.interval;
    }

    if (p.invuln <= 0 && Math.abs(self.x - p.x) < (self.w / 2 + p.w / 2 - 2) && Math.abs(self.y - p.y) < (self.h / 2 + p.h / 2 - 2)) {
      hurtPlayer(world);
    }
  },

  render(ctx, self) {
    ctx.save();
    ctx.translate(self.x, self.y);
    ctx.scale(self.facing || 1, 1);

    const flap = Math.sin(self.timer * 0.12);
    ctx.fillStyle = '#3a2880';
    ctx.beginPath();
    ctx.moveTo(0, -5);
    ctx.quadraticCurveTo(-40, -25 + flap * 12, -55, 8 + flap * 6);
    ctx.lineTo(-45, 10);
    ctx.quadraticCurveTo(-30, 6, -22, 10);
    ctx.lineTo(-10, 4); ctx.lineTo(0, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, -5);
    ctx.quadraticCurveTo(40, -25 + flap * 12, 55, 8 + flap * 6);
    ctx.lineTo(45, 10);
    ctx.quadraticCurveTo(30, 6, 22, 10);
    ctx.lineTo(10, 4); ctx.lineTo(0, 0);
    ctx.fill();
    ctx.strokeStyle = '#2a1860';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -5); ctx.lineTo(-50, -5 + flap * 8);
    ctx.moveTo(0, -5); ctx.lineTo(50, -5 + flap * 8);
    ctx.stroke();

    ctx.fillStyle = '#5a40b0';
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, -12, 13, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-8, -17); ctx.lineTo(-7, -28); ctx.lineTo(-2, -19);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(8, -17); ctx.lineTo(7, -28); ctx.lineTo(2, -19);
    ctx.fill();

    ctx.fillStyle = '#e0e0e0';
    ctx.beginPath();
    ctx.arc(0, -22, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(-2, -22, 1, 0, Math.PI * 2);
    ctx.arc(2, -22, 1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ff2050';
    ctx.beginPath();
    ctx.arc(-5, -11, 3, 0, Math.PI * 2);
    ctx.arc(5, -11, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffff00';
    ctx.beginPath();
    ctx.arc(-5, -11, 1, 0, Math.PI * 2);
    ctx.arc(5, -11, 1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.moveTo(-4, -4); ctx.lineTo(-2, 4); ctx.lineTo(0, -4);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, -4); ctx.lineTo(2, 4); ctx.lineTo(4, -4);
    ctx.fill();

    ctx.restore();
  },
});
