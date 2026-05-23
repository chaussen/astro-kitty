import { Bosses, Enemies, Pickups } from './registry.js';
import { beep } from './audio.js';
import { spawnParticles, updateParticles } from './particles.js';
import { initPlatforms, extendPlatforms } from './platforms.js';
import { dropBossLoot } from './drops.js';
import { makePlayer, updatePlayer, hurtPlayer } from '../entities/player.js';

export const canvas = document.getElementById('game');
export const ctx = canvas.getContext('2d');

export const world = {
  player: null,
  platforms: [], enemies: [], bullets: [], eBullets: [], particles: [], pickups: [],
  boss: null, cameraY: 0, targetCameraY: 0, score: 0, high: 0,
  state: 'play', time: 0, shake: 0, nextBossAt: 500, bossesDefeated: 0,
  stars: [], bossWarning: 0, maxAltitude: 0,
  bossArenaTop: 0, bossArenaBottom: 0,
  W: 0, H: 0,
};

try { world.high = parseInt(localStorage.getItem('astroKittyHigh') || '0') || 0; } catch (e) {}

function initStars() {
  world.stars = [];
  for (let i = 0; i < 70; i++) {
    world.stars.push({
      x: Math.random() * world.W,
      y: Math.random() * world.H * 4,
      size: 0.5 + Math.random() * 1.8,
      depth: 0.1 + Math.random() * 0.6,
      twinkle: Math.random() * Math.PI * 2,
    });
  }
}

export function restart() {
  world.player = makePlayer(world);
  world.platforms = []; world.enemies = []; world.bullets = [];
  world.eBullets = []; world.particles = []; world.pickups = [];
  world.boss = null; world.cameraY = 0; world.targetCameraY = 0; world.score = 0;
  world.state = 'play'; world.shake = 0; world.nextBossAt = 500;
  world.bossesDefeated = 0; world.bossWarning = 0; world.maxAltitude = 0;
  initStars();
  initPlatforms(world);
}

function spawnBoss() {
  const desc = Bosses.pick(world.bossesDefeated);
  if (!desc) return;

  world.bossArenaTop = world.cameraY;
  world.bossArenaBottom = world.cameraY + world.H;
  world.platforms.push({ x: -20, y: world.bossArenaBottom - 50, w: world.W + 40, h: 50, boss: true });
  const af = world.bossArenaBottom - 50;
  world.platforms.push({ x: 12, y: af - 105, w: 78, h: 12, boss: true });
  world.platforms.push({ x: world.W - 90, y: af - 105, w: 78, h: 12, boss: true });
  world.platforms.push({ x: world.W / 2 - 45, y: af - 200, w: 90, h: 12, boss: true });

  const fy = world.bossArenaBottom - 50;
  if (world.player.y + world.player.h / 2 > fy) {
    world.player.y = fy - world.player.h / 2;
    world.player.vy = 0;
  }
  world.enemies = world.enemies.filter(e => e.y < world.bossArenaTop - 10 || e.y > world.bossArenaBottom + 10);
  world.eBullets = [];

  world.boss = desc.spawn(world);
  world.state = 'boss';
  world.bossWarning = 90;
  world.shake = 8;
  beep(220, 0.3, 'sawtooth', 0.06);
  setTimeout(() => beep(330, 0.3, 'sawtooth', 0.06), 200);
}

function updateEnemies() {
  for (const e of world.enemies) {
    const desc = Enemies.get(e.type);
    if (desc && desc.update) desc.update(e, world);
  }
  world.enemies = world.enemies.filter(e => e.hp > 0 && e.y < world.cameraY + world.H + 100);
}

function updateBossEntity() {
  const boss = world.boss;
  if (!boss) return;
  boss.timer++;

  const desc = Bosses.get(boss.type);
  desc.update.call(desc, boss, world);

  for (const b of world.bullets) {
    if (Math.abs(b.x - boss.x) < (boss.w / 2 + b.radius) && Math.abs(b.y - boss.y) < (boss.h / 2 + b.radius)) {
      boss.hp--; b.life = 0;
      spawnParticles(world, b.x, b.y, '#ffa0d0', 6, 2.5);
      beep(380 + Math.random() * 50, 0.04, 'square', 0.035);
    }
  }

  if (boss.hp <= 0) {
    spawnParticles(world, boss.x, boss.y, '#ffe060', 35, 6, 50);
    spawnParticles(world, boss.x, boss.y, '#ff80c0', 25, 4, 40);
    spawnParticles(world, boss.x, boss.y, '#ffffff', 20, 5, 50);
    world.shake = 18;
    beep(700, 0.4, 'triangle', 0.06);
    setTimeout(() => beep(900, 0.3, 'triangle', 0.05), 150);
    world.score += 100;
    world.bossesDefeated++;
    world.nextBossAt = world.score + 600 + world.bossesDefeated * 150;

    const arenaFY = world.bossArenaBottom - 50;
    world.platforms = world.platforms.filter(plat => !(plat.boss && plat.w > world.W * 0.5));
    world.platforms.forEach(plat => { if (plat.boss) delete plat.boss; });
    const catX = Math.max(80, Math.min(world.W - 80, world.player.x));
    world.platforms.push({ x: catX - 70, y: arenaFY, w: 140, h: 14 });
    dropBossLoot(world, boss.x, boss.y);

    world.boss = null;
    world.state = 'play';
  }
}

function updateBullets() {
  for (const b of world.bullets) {
    b.vy += b.gravity || 0; b.x += b.vx; b.y += b.vy; b.life--; b.spin += 0.3;
  }
  world.bullets = world.bullets.filter(b => b.life > 0 && b.x > -20 && b.x < world.W + 20);

  const p = world.player;
  for (const b of world.eBullets) {
    b.x += b.vx; b.y += b.vy;
    if (b.gravity) b.vy += b.gravity;
    b.life--;
    if (p.invuln <= 0 && Math.abs(b.x - p.x) < (p.w / 2 + b.radius) && Math.abs(b.y - p.y) < (p.h / 2 + b.radius)) {
      hurtPlayer(world);
      b.life = 0;
    }
  }
  world.eBullets = world.eBullets.filter(b =>
    b.life > 0 &&
    b.y < world.cameraY + world.H + 50 &&
    b.y > world.cameraY - 50 &&
    b.x > -50 && b.x < world.W + 50
  );
}

function updatePickups() {
  const cat = world.player;
  for (const pk of world.pickups) {
    pk.anim++;
    if (pk.landed) {
      pk.bob = Math.sin(pk.anim * 0.08) * 2.5;
    } else {
      pk.vy += 0.35;
      pk.x += pk.vx; pk.y += pk.vy;
      pk.vx *= 0.96;
      if (pk.x < 0) pk.x = world.W;
      if (pk.x > world.W) pk.x = 0;
      if (pk.vy > 0) {
        for (const plat of world.platforms) {
          if (pk.x > plat.x + 2 && pk.x < plat.x + plat.w - 2) {
            const prevBot = pk.y - pk.vy + 7;
            const curBot = pk.y + 7;
            if (prevBot <= plat.y + 1 && curBot >= plat.y) {
              pk.y = plat.y - 7;
              pk.vy = 0; pk.vx = 0; pk.landed = true;
              break;
            }
          }
        }
      }
    }
    pk.life--;
    pk.flash = pk.life < 90 && pk.life % 6 < 3;
    const py = pk.y + (pk.landed ? pk.bob : 0);
    if (Math.abs(pk.x - cat.x) < 16 && Math.abs(py - cat.y) < 17) {
      const desc = Pickups.get(pk.type);
      if (desc) desc.apply(pk, world);
      pk.life = 0;
    }
  }
  world.pickups = world.pickups.filter(pk => pk.life > 0 && pk.y < world.cameraY + world.H + 400);
}

export function update(input) {
  world.time++;
  if (world.bossWarning > 0) world.bossWarning--;
  if (world.state === 'dead') {
    updateParticles(world);
    if (world.shake > 0) world.shake *= 0.9;
    input.jumpPressed = false;
    return;
  }

  updatePlayer(world, input);
  updateBullets();
  updateEnemies();

  if (world.boss) updateBossEntity();

  if (world.state === 'play') {
    const p = world.player;
    const desired = p.y - world.H * 0.6;
    world.targetCameraY = Math.min(0, desired);
    world.cameraY += (world.targetCameraY - world.cameraY) * 0.12;
    const altitude = Math.max(0, -desired);
    if (altitude > world.maxAltitude) world.maxAltitude = altitude;
    world.score = Math.floor(world.maxAltitude / 4);
    if (world.score >= world.nextBossAt) spawnBoss();
    extendPlatforms(world);
  }

  updatePickups();
  updateParticles(world);
  if (world.shake > 0) world.shake *= 0.85;
  input.jumpPressed = false;
}
