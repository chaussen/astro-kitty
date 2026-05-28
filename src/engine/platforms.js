import { Enemies } from './registry.js';

export function makePlatform(y, W) {
  const w = 70 + Math.random() * 110;
  const x = 20 + Math.random() * (W - w - 40);
  return { x, y, w, h: 14 };
}

function spawnRandomEnemy(platform) {
  const rat = Enemies.get('rat');
  const bat = Enemies.get('bat');
  const eyebot = Enemies.get('eyebot');
  if (!rat || !bat) return null;
  const roll = Math.random();
  if (roll < 0.40) return rat.spawn(platform);
  if (roll < 0.75) return bat.spawn(platform);
  return eyebot ? eyebot.spawn(platform) : rat.spawn(platform);
}

export function initPlatforms(world) {
  const { W, H } = world;
  world.platforms.push({ x: -50, y: H - 50, w: W + 100, h: 60, ground: true });
  let y = H - 130;
  for (let i = 0; i < 15; i++) {
    const p = makePlatform(y, W);
    world.platforms.push(p);
    if (i > 1 && Math.random() < 0.25 && p.w > 80) {
      const e = spawnRandomEnemy(p);
      if (e) world.enemies.push(e);
    }
    y -= 60 + Math.random() * 35;
  }
}

export function extendPlatforms(world) {
  const { W, H } = world;
  let topY = Infinity, botY = -Infinity;
  for (const p of world.platforms) {
    if (!p.ground) {
      if (p.y < topY) topY = p.y;
      if (p.y > botY) botY = p.y;
    }
  }
  if (topY === Infinity) topY = H - 100;
  if (botY === -Infinity) botY = H - 100;

  const visibleTop = world.cameraY - 200;
  while (topY > visibleTop - 1000) {
    topY -= 60 + Math.random() * 35;
    const p = makePlatform(topY, W);
    world.platforms.push(p);
    if (Math.random() < 0.35 && p.w > 80 && !world.boss) {
      const e = spawnRandomEnemy(p);
      if (e) world.enemies.push(e);
    }
  }

  const visibleBot = world.cameraY + H + 300;
  let addedDown = 0;
  while (botY < visibleBot && botY < H - 130 && addedDown < 4) {
    botY += 60 + Math.random() * 35;
    world.platforms.push(makePlatform(botY, W));
    addedDown++;
  }

  world.platforms = world.platforms.filter(p => p.ground || p.y < world.cameraY * 5);
}
