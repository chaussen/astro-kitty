import { Bosses } from '../engine/registry.js';
import { beep } from '../engine/audio.js';
import { spawnParticles } from '../engine/particles.js';
import { hurtPlayer } from '../entities/player.js';
import { chargeHorizontal, jumpSlam } from '../patterns/_index.js';

Bosses.register('kingrat', {
  name: 'KING RAT',
  size: { w: 58, h: 38 },
  baseHp: 22,
  attackPatterns: [
    chargeHorizontal({ speed: 2.5, duration: 90 }),
    jumpSlam({ jumpVy: -11, shockwaveCount: 2 }),
  ],

  spawn(world) {
    const mult = 1 + world.bossesDefeated * 0.3;
    return {
      type: 'kingrat', name: 'KING RAT',
      x: world.W / 2, y: world.bossArenaTop + 60,
      vx: 0, vy: 0, w: 58, h: 38,
      hp: Math.floor(22 * mult), maxHp: Math.floor(22 * mult),
      state: 'intro', timer: 0, facing: -1, onGround: false,
    };
  },

  update(self, world) {
    const { W } = world;
    const p = world.player;
    const chargeP = this.attackPatterns.find(a => a.type === 'chargeHorizontal');
    const jumpP = this.attackPatterns.find(a => a.type === 'jumpSlam');

    self.vy += 0.5;
    self.x += self.vx; self.y += self.vy;
    const floorY = world.bossArenaBottom - 50;
    if (self.y + self.h / 2 >= floorY) {
      const wasAir = !self.onGround;
      self.y = floorY - self.h / 2; self.vy = 0; self.onGround = true;
      if (wasAir && self.state === 'jump' && self.timer > 20) {
        self.state = 'idle'; self.timer = 0; self.vx = 0;
        world.shake = 12;
        beep(120, 0.2, 'sawtooth', 0.05);
        for (let i = 0; i < jumpP.shockwaveCount; i++) {
          world.eBullets.push({ x: self.x - 25 - i * 45, y: self.y + 10, vx: -1.6, vy: -1.5 - i * 0.3, radius: 7, life: 60, color: '#ffd060', gravity: 0.2, style: 'cheese' });
          world.eBullets.push({ x: self.x + 25 + i * 45, y: self.y + 10, vx: 1.6, vy: -1.5 - i * 0.3, radius: 7, life: 60, color: '#ffd060', gravity: 0.2, style: 'cheese' });
        }
      }
    } else { self.onGround = false; }

    if (self.x < self.w / 2) { self.x = self.w / 2; self.vx = Math.abs(self.vx) * 0.5; }
    if (self.x > W - self.w / 2) { self.x = W - self.w / 2; self.vx = -Math.abs(self.vx) * 0.5; }

    if (self.state === 'intro') {
      if (self.timer > 60) { self.state = 'idle'; self.timer = 0; }
    } else if (self.state === 'idle' && self.onGround) {
      self.facing = p.x < self.x ? -1 : 1;
      self.vx *= 0.85;
      if (self.timer > 100) {
        if (Math.random() < 0.5) { self.state = 'charge'; self.vx = self.facing * chargeP.speed; }
        else { self.state = 'jump'; self.vy = jumpP.jumpVy; self.vx = Math.max(-2, Math.min(2, (p.x - self.x) * 0.04)); }
        self.timer = 0;
      }
    } else if (self.state === 'charge') {
      if (self.timer > chargeP.duration) { self.state = 'idle'; self.timer = 0; self.vx = 0; }
      if ((self.x < 60 && self.vx < 0) || (self.x > W - 60 && self.vx > 0)) { self.vx *= -1; self.facing *= -1; }
    }

    if (p.invuln <= 0 && Math.abs(self.x - p.x) < (self.w / 2 + p.w / 2 - 2) && Math.abs(self.y - p.y) < (self.h / 2 + p.h / 2 - 2)) {
      hurtPlayer(world);
    }
  },

  render(ctx, self) {
    ctx.save();
    ctx.translate(self.x, self.y);
    ctx.scale(self.facing || 1, 1);

    ctx.fillStyle = '#9a7060';
    ctx.beginPath();
    ctx.ellipse(0, 0, 42, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c0a090';
    ctx.beginPath();
    ctx.ellipse(0, 8, 32, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9a7060';
    ctx.beginPath();
    ctx.ellipse(30, -5, 24, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(22, -22, 8, 0, Math.PI * 2);
    ctx.arc(38, -20, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#604030';
    ctx.beginPath();
    ctx.arc(22, -22, 4.5, 0, Math.PI * 2);
    ctx.arc(38, -20, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff2030';
    ctx.beginPath();
    ctx.arc(26, -8, 3.5, 0, Math.PI * 2);
    ctx.arc(36, -8, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffff00';
    ctx.beginPath();
    ctx.arc(26, -8, 1.5, 0, Math.PI * 2);
    ctx.arc(36, -8, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd700';
    ctx.beginPath();
    ctx.moveTo(18, -20); ctx.lineTo(22, -32); ctx.lineTo(28, -25);
    ctx.lineTo(34, -32); ctx.lineTo(40, -25); ctx.lineTo(44, -32);
    ctx.lineTo(44, -20); ctx.lineTo(18, -20);
    ctx.fill();
    ctx.fillStyle = '#cc9900';
    ctx.fillRect(18, -22, 28, 3);
    ctx.fillStyle = '#ff2060';
    ctx.beginPath();
    ctx.arc(31, -22, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'white';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(40, 0); ctx.lineTo(54, -3);
    ctx.moveTo(40, 2); ctx.lineTo(54, 4);
    ctx.stroke();
    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.moveTo(40, 5); ctx.lineTo(43, 12); ctx.lineTo(46, 5);
    ctx.fill();
    ctx.strokeStyle = '#604030';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-38, 2);
    ctx.quadraticCurveTo(-55, 6, -58, -10);
    ctx.stroke();

    ctx.restore();
  },
});
