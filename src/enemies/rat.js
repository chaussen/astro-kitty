import { Enemies } from '../engine/registry.js';
import { beep } from '../engine/audio.js';
import { spawnParticles } from '../engine/particles.js';
import { maybeDropPickup } from '../engine/drops.js';
import { hurtPlayer } from '../entities/player.js';

Enemies.register('rat', {
  spawn(platform) {
    return {
      type: 'rat',
      x: platform.x + platform.w / 2,
      y: platform.y - 10,
      vx: (Math.random() < 0.5 ? -1 : 1) * (0.6 + Math.random() * 0.4),
      w: 22, h: 12, hp: 1,
      platform, facing: 1, animT: 0,
    };
  },

  update(self, world) {
    self.animT++;
    self.x += self.vx;
    if (self.platform) {
      if (self.x < self.platform.x + 10) { self.x = self.platform.x + 10; self.vx = Math.abs(self.vx); }
      if (self.x > self.platform.x + self.platform.w - 10) { self.x = self.platform.x + self.platform.w - 10; self.vx = -Math.abs(self.vx); }
    }
    self.facing = self.vx > 0 ? 1 : -1;

    const p = world.player;
    if (p.vy > 0 && p.x + p.w / 2 > self.x - self.w / 2 && p.x - p.w / 2 < self.x + self.w / 2) {
      const prevBottom = p.y + p.h / 2 - p.vy;
      if (prevBottom <= self.y - self.h / 2 + 4) {
        self.hp = 0; p.vy = -8; p.squish = 0.6;
        world.score += 15;
        spawnParticles(world, self.x, self.y, '#a08070', 12, 3);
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
          spawnParticles(world, self.x, self.y, '#a08070', 12, 3);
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

    ctx.fillStyle = '#807070';
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(7, -1, 6, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(7, -5, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a08080';
    ctx.beginPath();
    ctx.arc(7, -5, 1.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#605050';
    ctx.lineWidth = 1.5;
    const wig = Math.sin(self.animT * 0.2) * 3;
    ctx.beginPath();
    ctx.moveTo(-9, 0);
    ctx.quadraticCurveTo(-15, wig, -18, -2 + wig);
    ctx.stroke();

    ctx.fillStyle = '#ff3030';
    ctx.beginPath();
    ctx.arc(10, -2, 1.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#605050';
    const stride = Math.sin(self.animT * 0.3) * 2;
    ctx.fillRect(-3 + stride, 4, 2.5, 3);
    ctx.fillRect(3 - stride, 4, 2.5, 3);

    ctx.restore();
  },
});
