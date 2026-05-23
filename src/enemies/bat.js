import { Enemies } from '../engine/registry.js';
import { beep } from '../engine/audio.js';
import { spawnParticles } from '../engine/particles.js';
import { maybeDropPickup } from '../engine/drops.js';
import { hurtPlayer } from '../entities/player.js';

Enemies.register('bat', {
  spawn(platform) {
    const by = platform.y - 60 - Math.random() * 80;
    return {
      type: 'bat',
      x: platform.x + Math.random() * platform.w,
      y: by, baseY: by,
      vx: (Math.random() < 0.5 ? -1 : 1) * (0.5 + Math.random() * 0.4),
      w: 22, h: 18, hp: 1,
      facing: 1, animT: Math.random() * 100,
    };
  },

  update(self, world) {
    self.animT++;
    self.x += self.vx;
    self.y = self.baseY + Math.sin(self.animT * 0.05) * 22;
    if (self.x < 20) self.vx = Math.abs(self.vx);
    if (self.x > world.W - 20) self.vx = -Math.abs(self.vx);
    self.facing = self.vx > 0 ? 1 : -1;

    const p = world.player;
    if (p.vy > 0 && p.x + p.w / 2 > self.x - self.w / 2 && p.x - p.w / 2 < self.x + self.w / 2) {
      const prevBottom = p.y + p.h / 2 - p.vy;
      if (prevBottom <= self.y - self.h / 2 + 4) {
        self.hp = 0; p.vy = -8; p.squish = 0.6;
        world.score += 15;
        spawnParticles(world, self.x, self.y, '#a090ff', 12, 3);
        beep(600, 0.1, 'square', 0.04);
        maybeDropPickup(world, self.x, self.y);
        return;
      }
    }

    for (const b of world.bullets) {
      if (Math.abs(b.x - self.x) < (self.w / 2 + b.radius) && Math.abs(b.y - self.y) < (self.h / 2 + b.radius)) {
        self.hp--; b.life = 0;
        spawnParticles(world, b.x, b.y, '#ff80c0', 5, 2);
        if (self.hp <= 0) {
          spawnParticles(world, self.x, self.y, '#a090ff', 12, 3);
          world.score += 10;
          beep(280, 0.06, 'square', 0.04);
          maybeDropPickup(world, self.x, self.y);
        } else { beep(450, 0.04, 'square', 0.03); }
      }
    }

    if (p.invuln <= 0 && Math.abs(self.x - p.x) < (self.w / 2 + p.w / 2 - 2) && Math.abs(self.y - p.y) < (self.h / 2 + p.h / 2 - 2)) {
      hurtPlayer(world);
    }
  },

  render(ctx, self) {
    ctx.save();
    ctx.translate(self.x, self.y);
    ctx.scale(self.facing || 1, 1);

    const flap = Math.sin(self.animT * 0.4);
    ctx.fillStyle = '#5040a0';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-9, -8 + flap * 5, -14, flap * 3);
    ctx.lineTo(-10, 3);
    ctx.quadraticCurveTo(-7, 0, -3, 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(9, -8 + flap * 5, 14, flap * 3);
    ctx.lineTo(10, 3);
    ctx.quadraticCurveTo(7, 0, 3, 2);
    ctx.fill();

    ctx.fillStyle = '#6050b0';
    ctx.beginPath();
    ctx.ellipse(0, 0, 5, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-3, -4); ctx.lineTo(-2, -10); ctx.lineTo(0, -5);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(3, -4); ctx.lineTo(2, -10); ctx.lineTo(0, -5);
    ctx.fill();

    ctx.fillStyle = '#ff3030';
    ctx.fillRect(-3, -2, 2, 1.5);
    ctx.fillRect(1, -2, 2, 1.5);

    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.moveTo(-2, 2); ctx.lineTo(-1, 5); ctx.lineTo(0, 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, 2); ctx.lineTo(1, 5); ctx.lineTo(2, 2);
    ctx.fill();

    ctx.restore();
  },
});
