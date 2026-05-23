import { Bosses } from '../engine/registry.js';
import { beep } from '../engine/audio.js';
import { spawnParticles } from '../engine/particles.js';
import { hurtPlayer } from '../entities/player.js';
import { spreadShot } from '../patterns/_index.js';

Bosses.register('dogo', {
  name: 'BOSS DOGO',
  size: { w: 64, h: 46 },
  baseHp: 18,
  attackPatterns: [
    spreadShot({ count: 3, spread: 0.22, speed: 4.5, cooldown: 70 }),
  ],

  spawn(world) {
    const mult = 1 + world.bossesDefeated * 0.3;
    return {
      type: 'dogo', name: 'BOSS DOGO',
      x: world.W / 2, y: world.bossArenaTop + 60,
      vx: 0, vy: 0, w: 64, h: 46,
      hp: Math.floor(18 * mult), maxHp: Math.floor(18 * mult),
      state: 'intro', timer: 0, shotCD: 120, facing: -1, onGround: false,
    };
  },

  update(self, world) {
    const { W } = world;
    const p = world.player;
    const shotP = this.attackPatterns.find(a => a.type === 'spreadShot');

    self.vy += 0.5;
    self.x += self.vx; self.y += self.vy;
    const floorY = world.bossArenaBottom - 50;
    if (self.y + self.h / 2 >= floorY) {
      self.y = floorY - self.h / 2; self.vy = 0; self.onGround = true;
    } else { self.onGround = false; }
    if (self.x < self.w / 2) { self.x = self.w / 2; self.vx = Math.abs(self.vx); }
    if (self.x > W - self.w / 2) { self.x = W - self.w / 2; self.vx = -Math.abs(self.vx); }
    self.facing = p.x < self.x ? -1 : 1;

    if (self.state === 'intro') {
      if (self.timer > 60) { self.state = 'fight'; self.timer = 0; }
      self.vx *= 0.9;
    } else if (self.state === 'fight') {
      const desiredVx = self.facing * 0.8;
      self.vx += (desiredVx - self.vx) * 0.04;
      self.shotCD--;
      if (self.shotCD <= 0 && self.onGround) {
        const dx = p.x - self.x, dy = p.y - self.y;
        const baseAng = Math.atan2(dy, dx);
        const half = Math.floor(shotP.count / 2);
        for (let i = -half; i <= half; i++) {
          const ang = baseAng + i * shotP.spread;
          world.eBullets.push({
            x: self.x + self.facing * 30, y: self.y - 8,
            vx: Math.cos(ang) * shotP.speed, vy: Math.sin(ang) * shotP.speed,
            radius: 6, life: 100, color: '#ff5050',
          });
        }
        self.shotCD = shotP.cooldown;
        beep(200, 0.08, 'sawtooth', 0.04);
        spawnParticles(world, self.x + self.facing * 30, self.y - 8, '#ff7070', 6, 2);
      }
      if (self.onGround && Math.random() < 0.005) { self.vy = -10; }
    }

    if (p.invuln <= 0 && Math.abs(self.x - p.x) < (self.w / 2 + p.w / 2 - 2) && Math.abs(self.y - p.y) < (self.h / 2 + p.h / 2 - 2)) {
      hurtPlayer(world);
    }
  },

  render(ctx, self) {
    ctx.save();
    ctx.translate(self.x, self.y);
    ctx.scale(self.facing || 1, 1);

    ctx.fillStyle = '#6a3010';
    ctx.beginPath();
    ctx.ellipse(0, 0, 32, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a05030';
    ctx.beginPath();
    ctx.ellipse(0, 8, 26, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6a3010';
    ctx.beginPath();
    ctx.ellipse(22, -8, 21, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4a2008';
    ctx.beginPath();
    ctx.ellipse(38, -4, 9, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(44, -7, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#444';
    ctx.beginPath();
    ctx.arc(43, -8, 1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#4a2008';
    ctx.save();
    ctx.translate(12, -18); ctx.rotate(0.4);
    ctx.beginPath();
    ctx.ellipse(0, 0, 5, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.translate(30, -18); ctx.rotate(-0.2);
    ctx.beginPath();
    ctx.ellipse(0, 0, 5, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#ff5040';
    ctx.beginPath();
    ctx.arc(28, -10, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffff00';
    ctx.beginPath();
    ctx.arc(28, -10, 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3a1808';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(24, -18); ctx.lineTo(34, -14);
    ctx.stroke();

    ctx.fillStyle = '#202020';
    ctx.fillRect(-2, 8, 28, 7);
    ctx.fillStyle = '#a0a0a0';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(0 + i * 7, 8);
      ctx.lineTo(3 + i * 7, 1);
      ctx.lineTo(6 + i * 7, 8);
      ctx.fill();
    }

    ctx.fillStyle = '#6a3010';
    ctx.fillRect(-16, 14, 6, 14);
    ctx.fillRect(14, 14, 6, 14);

    ctx.beginPath();
    ctx.moveTo(-30, -2);
    ctx.quadraticCurveTo(-42, -10, -38, -18);
    ctx.quadraticCurveTo(-32, -22, -30, -16);
    ctx.lineTo(-32, -10);
    ctx.fill();

    if (self.shotCD < 25) {
      ctx.fillStyle = 'white';
      ctx.beginPath();
      ctx.moveTo(36, -2); ctx.lineTo(38, 5); ctx.lineTo(40, -2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(40, -2); ctx.lineTo(42, 5); ctx.lineTo(44, -2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,100,80,0.6)';
      ctx.beginPath();
      ctx.ellipse(40, 2, 4, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = '#3a1808';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(34, 0);
      ctx.quadraticCurveTo(38, 4, 42, 0);
      ctx.stroke();
    }

    ctx.restore();
  },
});
