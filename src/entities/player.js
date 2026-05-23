import { beep } from '../engine/audio.js';
import { spawnParticles } from '../engine/particles.js';

export function makePlayer(world) {
  return {
    x: world.W / 2, y: world.H - 80,
    vx: 0, vy: 0, w: 22, h: 22,
    onGround: false, coyote: 0, jumpBuffer: 0, facing: 1,
    hp: 6, maxHp: 6, invuln: 0, shootCD: 0, animTime: 0, squish: 1,
    powerup: null, powerupTime: 0,
  };
}

export function shoot(world) {
  const p = world.player;
  if (p.powerup === 'feather') {
    for (let i = -1; i <= 1; i++) {
      world.bullets.push({ x: p.x + p.facing * 12, y: p.y - 3, vx: p.facing * 7, vy: -2 + i * 1.4, life: 80, radius: 4, spin: 0, gravity: 0.22 });
    }
  } else {
    world.bullets.push({ x: p.x + p.facing * 12, y: p.y - 3, vx: p.facing * 7, vy: -2, life: 80, radius: 4, spin: 0, gravity: 0.22 });
  }
  p.shootCD = p.powerup === 'laser' ? 4 : 12;
  beep(700 + Math.random() * 200, 0.04, p.powerup === 'laser' ? 'sawtooth' : 'square', 0.03);
  spawnParticles(world, p.x + p.facing * 14, p.y - 3, '#ff80c0', 2, 1.2, 8);
}

export function hurtPlayer(world) {
  const p = world.player;
  if (p.invuln > 0) return;
  p.hp--;
  p.invuln = 180;
  p.vy = -6;
  p.vx += (Math.random() < 0.5 ? -1 : 1) * 3;
  world.shake = 10;
  spawnParticles(world, p.x, p.y, '#ff5070', 12, 4, 30);
  beep(140, 0.2, 'sawtooth', 0.05);
  if (p.hp <= 0) die(world);
}

export function die(world) {
  if (world.state === 'dead') return;
  world.state = 'dead';
  spawnParticles(world, world.player.x, world.player.y, '#ffb070', 25, 5, 50);
  spawnParticles(world, world.player.x, world.player.y, '#ffffff', 15, 3, 40);
  beep(120, 0.5, 'sawtooth', 0.06);
  setTimeout(() => beep(80, 0.4, 'sawtooth', 0.05), 200);
  world.shake = 15;
  if (world.score > world.high) {
    world.high = world.score;
    try { localStorage.setItem('astroKittyHigh', String(world.high)); } catch (e) {}
  }
}

export function updatePlayer(world, input) {
  const { W } = world;
  const p = world.player;
  p.animTime++;
  if (p.squish < 1) p.squish += 0.08;

  const accel = 0.6, maxSpd = 4, friction = 0.82;
  if (input.left) { p.vx -= accel; p.facing = -1; }
  if (input.right) { p.vx += accel; p.facing = 1; }
  if (!input.left && !input.right) p.vx *= friction;
  p.vx = Math.max(-maxSpd, Math.min(maxSpd, p.vx));

  if (input.jumpPressed) p.jumpBuffer = 8;
  if (p.jumpBuffer > 0 && p.coyote > 0) {
    p.vy = -12; p.coyote = 0; p.jumpBuffer = 0; p.onGround = false; p.squish = 0.6;
    beep(400, 0.08, 'square', 0.035);
    spawnParticles(world, p.x, p.y + p.h / 2, '#a080ff', 4, 1.5, 15);
  }
  p.jumpBuffer--; p.coyote--;
  if (!input.jumpHeld && p.vy < -5) p.vy = -5;

  p.vy += 0.45;
  if (p.vy > 13) p.vy = 13;

  p.x += p.vx;
  p.y += p.vy;

  if (p.x < -p.w / 2) p.x = W + p.w / 2;
  if (p.x > W + p.w / 2) p.x = -p.w / 2;

  p.onGround = false;
  if (p.vy >= 0) {
    for (const plat of world.platforms) {
      if (p.x + p.w / 2 > plat.x && p.x - p.w / 2 < plat.x + plat.w) {
        const prevBottom = p.y + p.h / 2 - p.vy;
        const curBottom = p.y + p.h / 2;
        if (prevBottom <= plat.y + 1 && curBottom >= plat.y) {
          p.y = plat.y - p.h / 2;
          p.vy = 0;
          p.onGround = true;
          p.coyote = 8;
          break;
        }
      }
    }
  }

  if (world.state === 'boss') {
    if (p.y < world.bossArenaTop - 20) { p.y = world.bossArenaTop - 20; p.vy = Math.max(0, p.vy); }
  }

  if (p.shootCD > 0) p.shootCD--;
  if (input.shootHeld && p.shootCD <= 0) shoot(world);
  if (p.invuln > 0) p.invuln--;
  if (p.powerupTime > 0) { p.powerupTime--; if (p.powerupTime <= 0) p.powerup = null; }
}

export function drawPlayer(ctx, p, time) {
  const blink = p.invuln > 0 && p.powerup !== 'catnip' && Math.floor(p.invuln / 4) % 2 === 0;
  if (blink) return;
  const squishY = p.squish;
  ctx.save();
  ctx.translate(p.x, p.y + p.h / 2 * (1 - squishY));
  ctx.scale(p.facing, squishY);

  const tailWave = Math.sin(p.animTime * 0.15) * 0.3 + p.vx * 0.1;
  ctx.fillStyle = '#ffa050';
  ctx.beginPath();
  ctx.moveTo(-9, 2);
  ctx.quadraticCurveTo(-16, -2 + tailWave * 6, -15, -10 + tailWave * 3);
  ctx.quadraticCurveTo(-14, -14, -11, -12);
  ctx.quadraticCurveTo(-12, -4, -7, 4);
  ctx.fill();

  ctx.strokeStyle = '#d07030';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-13, -8 + tailWave * 4); ctx.lineTo(-11, -8 + tailWave * 4);
  ctx.moveTo(-10, -2 + tailWave * 3); ctx.lineTo(-8, -1 + tailWave * 3);
  ctx.stroke();

  ctx.fillStyle = '#ffb060';
  ctx.beginPath();
  ctx.ellipse(0, 0, 10, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d07030';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-6, -3); ctx.lineTo(-4, -3);
  ctx.moveTo(-7, 0); ctx.lineTo(-4, 0);
  ctx.moveTo(-6, 3); ctx.lineTo(-4, 3);
  ctx.stroke();
  ctx.fillStyle = '#fff5e0';
  ctx.beginPath();
  ctx.ellipse(0, 3, 5, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffb060';
  ctx.beginPath();
  ctx.ellipse(5, -3, 8, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-1, -9); ctx.lineTo(2, -15); ctx.lineTo(5, -9);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(7, -9); ctx.lineTo(11, -15); ctx.lineTo(13, -8);
  ctx.fill();
  ctx.fillStyle = '#ff9090';
  ctx.beginPath();
  ctx.moveTo(1, -10); ctx.lineTo(2, -13); ctx.lineTo(4, -10);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(9, -10); ctx.lineTo(11, -13); ctx.lineTo(11, -8);
  ctx.fill();

  ctx.fillStyle = '#ffe0d0';
  ctx.beginPath();
  ctx.arc(2, 0, 1.5, 0, Math.PI * 2);
  ctx.arc(10, 0, 1.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#1a1a2e';
  ctx.beginPath();
  ctx.arc(4, -3, 1.6, 0, Math.PI * 2);
  ctx.arc(9, -3, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'white';
  ctx.beginPath();
  ctx.arc(4.5, -3.5, 0.5, 0, Math.PI * 2);
  ctx.arc(9.5, -3.5, 0.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ff7080';
  ctx.beginPath();
  ctx.moveTo(6, -1); ctx.lineTo(7, 0); ctx.lineTo(8, -1);
  ctx.fill();
  ctx.strokeStyle = '#a04050';
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(7, 0.5); ctx.quadraticCurveTo(6, 2, 5, 1.5);
  ctx.moveTo(7, 0.5); ctx.quadraticCurveTo(8, 2, 9, 1.5);
  ctx.stroke();

  ctx.restore();
}
