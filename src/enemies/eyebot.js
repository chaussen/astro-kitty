import { Enemies } from '../engine/registry.js';
import { beep } from '../engine/audio.js';
import { spawnParticles } from '../engine/particles.js';
import { maybeDropPickup } from '../engine/drops.js';
import { hurtPlayer } from '../entities/player.js';

Enemies.register('eyebot', {
  spawn(platform) {
    return {
      type: 'eyebot',
      x: platform.x + platform.w / 2,
      y: platform.y - 50 - Math.random() * 20,
      w: 28, h: 28, hp: 2,
      startX: platform.x + platform.w / 2,
      patrolRange: 50 + Math.random() * 40,
      patrolDir: Math.random() < 0.5 ? -1 : 1,
      vx: 0.3 + Math.random() * 0.15,
      facing: 1,
      animT: Math.random() * 100,
      state: 'idle',
      stateTimer: 0,
      pupilAngle: 0,
      glowIntensity: 0,
      detectionRange: 180,
    };
  },

  update(self, world) {
    self.animT++;
    self.stateTimer--;

    const p = world.player;
    const dx = p.x - self.x;
    const dy = p.y - self.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    self.pupilAngle = Math.atan2(dy, dx);

    // --- Stomp check ---
    if (p.vy > 0 &&
        p.x + p.w / 2 > self.x - self.w / 2 &&
        p.x - p.w / 2 < self.x + self.w / 2) {
      const prevBottom = p.y + p.h / 2 - p.vy;
      if (prevBottom <= self.y - self.h / 2 + 4) {
        self.hp = 0; p.vy = -8; p.squish = 0.6;
        world.score += 15;
        spawnParticles(world, self.x, self.y, '#8855cc', 12, 3);
        beep(600, 0.1, 'square', 0.04);
        maybeDropPickup(world, self.x, self.y);
        return;
      }
    }

    // --- Bullet damage ---
    for (const b of world.bullets) {
      if (Math.abs(b.x - self.x) < (self.w / 2 + b.radius) &&
          Math.abs(b.y - self.y) < (self.h / 2 + b.radius)) {
        self.hp--; b.life = 0;
        spawnParticles(world, b.x, b.y, '#ff80c0', 5, 2);
        if (self.hp <= 0) {
          spawnParticles(world, self.x, self.y, '#8855cc', 12, 3);
          spawnParticles(world, self.x, self.y, '#00ffff', 8, 2);
          world.score += 15;
          beep(280, 0.06, 'square', 0.04);
          maybeDropPickup(world, self.x, self.y);
        } else {
          beep(450, 0.04, 'square', 0.03);
        }
      }
    }

    // --- State machine ---
    switch (self.state) {
      case 'idle':
        self.x += self.patrolDir * self.vx;
        if (Math.abs(self.x - self.startX) > self.patrolRange) {
          self.patrolDir *= -1;
          self.x = self.startX + self.patrolDir * self.patrolRange;
        }
        self.facing = self.patrolDir;
        self.glowIntensity = 0;

        if (dist < self.detectionRange) {
          self.state = 'lockon';
          self.stateTimer = 40; // ~0.67s at 60fps
        }
        break;

      case 'lockon':
        self.glowIntensity = 0.6 + 0.4 * Math.sin(self.stateTimer * 0.5);
        if (self.stateTimer <= 0) {
          self.state = 'fire';
        }
        break;

      case 'fire':
        self.glowIntensity = 1;
        // Fire laser toward player
        const speed = 2.5;
        const len = Math.sqrt(dx * dx + dy * dy) || 1;
        world.eBullets.push({
          x: self.x,
          y: self.y + self.h / 2,
          vx: (dx / len) * speed,
          vy: (dy / len) * speed,
          radius: 4,
          life: 90,
          color: '#00ffff',
        });
        beep(800, 0.06, 'square', 0.035);
        self.stateTimer = 90; // ~1.5s cooldown
        self.state = 'cooldown';
        break;

      case 'cooldown':
        self.glowIntensity = 0.2;
        if (self.stateTimer <= 0) {
          self.state = 'idle';
        }
        break;
    }

    // --- Player collision damage ---
    if (p.invuln <= 0 &&
        Math.abs(self.x - p.x) < (self.w / 2 + p.w / 2 - 2) &&
        Math.abs(self.y - p.y) < (self.h / 2 + p.h / 2 - 2)) {
      hurtPlayer(world);
    }
  },

  render(ctx, self) {
    ctx.save();
    ctx.translate(self.x, self.y);

    const bob = Math.sin(self.animT * 0.04) * 3;

    // Outer glow (pulses during lock-on)
    if (self.glowIntensity > 0.05) {
      ctx.save();
      ctx.globalAlpha = self.glowIntensity * 0.25;
      ctx.beginPath();
      ctx.arc(0, bob, self.w * 0.7, 0, Math.PI * 2);
      ctx.fillStyle = '#00ffff';
      ctx.fill();
      ctx.restore();
    }

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.arc(1, bob + 1, self.w / 2, 0, Math.PI * 2);
    ctx.fill();

    // Main body (radial gradient)
    const grad = ctx.createRadialGradient(-4, bob - 4, 2, 0, bob, self.w / 2);
    grad.addColorStop(0, '#7755bb');
    grad.addColorStop(0.6, '#442288');
    grad.addColorStop(1, '#221144');
    ctx.beginPath();
    ctx.arc(0, bob, self.w / 2, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = '#9966dd';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Glow ring during lock-on/fire
    if (self.glowIntensity > 0.4) {
      ctx.beginPath();
      ctx.arc(0, bob, self.w / 2 + 3, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(0, 255, 255, ${self.glowIntensity * 0.5})`;
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Eye white
    ctx.beginPath();
    ctx.arc(0, bob, self.w * 0.32, 0, Math.PI * 2);
    ctx.fillStyle = '#eeeeff';
    ctx.fill();

    // Pupil (tracks player)
    const pr = self.w * 0.16;
    const pd = self.w * 0.1;
    const px = Math.cos(self.pupilAngle) * pd;
    const py = Math.sin(self.pupilAngle) * pd + bob;
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fillStyle = '#000000';
    ctx.fill();

    // Pupil highlight
    ctx.beginPath();
    ctx.arc(px - pr * 0.3, py - pr * 0.3, pr * 0.35, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();

    // Antennae
    ctx.strokeStyle = '#9966dd';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-5, bob - self.h / 2 + 2);
    ctx.lineTo(-9, bob - self.h / 2 - 8);
    ctx.moveTo(5, bob - self.h / 2 + 2);
    ctx.lineTo(9, bob - self.h / 2 - 8);
    ctx.stroke();

    // Antenna tips
    ctx.beginPath();
    ctx.arc(-9, bob - self.h / 2 - 8, 2, 0, Math.PI * 2);
    ctx.arc(9, bob - self.h / 2 - 8, 2, 0, Math.PI * 2);
    ctx.fillStyle = '#ff66aa';
    ctx.fill();

    ctx.restore();
  },
});
