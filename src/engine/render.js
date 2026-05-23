import { Enemies, Bosses, Pickups } from './registry.js';
import { world, ctx } from './core.js';
import { input, buttons } from './input.js';
import { drawPlayer } from '../entities/player.js';

function lerpColor(a, b, t) {
  const ah = parseInt(a.slice(1), 16), bh = parseInt(b.slice(1), 16);
  const ar = (ah >> 16) & 0xff, ag = (ah >> 8) & 0xff, ab = ah & 0xff;
  const br = (bh >> 16) & 0xff, bg = (bh >> 8) & 0xff, bb = bh & 0xff;
  return `rgb(${Math.round(ar + (br - ar) * t)},${Math.round(ag + (bg - ag) * t)},${Math.round(ab + (bb - ab) * t)})`;
}

function drawHeart(x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 16;
  ctx.scale(s, s);
  ctx.fillStyle = filled ? '#ff5070' : 'rgba(255,255,255,0.15)';
  ctx.strokeStyle = filled ? '#ff90a0' : 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(8, 14);
  ctx.bezierCurveTo(8, 11, 2, 8, 2, 5);
  ctx.bezierCurveTo(2, 1, 8, 1, 8, 6);
  ctx.bezierCurveTo(8, 1, 14, 1, 14, 5);
  ctx.bezierCurveTo(14, 8, 8, 11, 8, 14);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawPickup(pk) {
  ctx.save();
  ctx.translate(pk.x, pk.y + (pk.landed ? pk.bob : 0));

  const desc = Pickups.get(pk.type);
  if (!desc) { ctx.restore(); return; }

  ctx.fillStyle = desc.glowColor;
  ctx.globalAlpha = (0.22 + 0.16 * Math.sin(pk.anim * 0.1)) * (pk.flash ? 0.5 : 1);
  ctx.beginPath();
  ctx.arc(0, 0, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = pk.flash ? 0.6 : 1;

  desc.renderBody(ctx, pk);

  ctx.globalAlpha = 1;
  ctx.restore();
}

function drawBullets() {
  for (const b of world.bullets) {
    ctx.strokeStyle = 'rgba(255,140,200,0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(b.x, b.y);
    for (let i = 1; i <= 5; i++) {
      const wx = b.x - b.vx * 0.9 * i;
      const wy = b.y + Math.sin(b.spin - i * 0.8) * 2.2;
      ctx.lineTo(wx, wy);
    }
    ctx.stroke();

    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.spin);
    ctx.fillStyle = '#ff70b0';
    ctx.beginPath();
    ctx.arc(0, 0, b.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c04080';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.ellipse(0, 0, b.radius * 0.95, b.radius * 0.4, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, 0, b.radius * 0.95, b.radius * 0.4, Math.PI / 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, 0, b.radius * 0.95, b.radius * 0.4, -Math.PI / 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,210,225,0.55)';
    ctx.beginPath();
    ctx.arc(-b.radius * 0.3, -b.radius * 0.3, b.radius * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawEBullets() {
  for (const b of world.eBullets) {
    ctx.fillStyle = b.color || '#ff5050';
    ctx.globalAlpha = 0.3;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.radius * 1.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(b.x - 1, b.y - 1, b.radius * 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawButtons() {
  for (const [name, b] of Object.entries(buttons)) {
    const isPressed =
      (name === 'left' && input.left) ||
      (name === 'right' && input.right) ||
      (name === 'jump' && input.jumpHeld) ||
      (name === 'shoot' && input.shootHeld);
    ctx.fillStyle = isPressed ? 'rgba(255,255,255,0.35)' : 'rgba(20,15,40,0.55)';
    ctx.strokeStyle = b.color || 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(b.cx, b.cy, b.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = b.color || 'white';
    if (name === 'left') {
      ctx.beginPath();
      ctx.moveTo(b.cx - b.r * 0.4, b.cy);
      ctx.lineTo(b.cx + b.r * 0.18, b.cy - b.r * 0.35);
      ctx.lineTo(b.cx + b.r * 0.18, b.cy + b.r * 0.35);
      ctx.fill();
    } else if (name === 'right') {
      ctx.beginPath();
      ctx.moveTo(b.cx + b.r * 0.4, b.cy);
      ctx.lineTo(b.cx - b.r * 0.18, b.cy - b.r * 0.35);
      ctx.lineTo(b.cx - b.r * 0.18, b.cy + b.r * 0.35);
      ctx.fill();
    } else if (name === 'jump') {
      ctx.beginPath();
      ctx.moveTo(b.cx, b.cy - b.r * 0.45);
      ctx.lineTo(b.cx - b.r * 0.35, b.cy + b.r * 0.05);
      ctx.lineTo(b.cx - b.r * 0.15, b.cy + b.r * 0.05);
      ctx.lineTo(b.cx - b.r * 0.15, b.cy + b.r * 0.4);
      ctx.lineTo(b.cx + b.r * 0.15, b.cy + b.r * 0.4);
      ctx.lineTo(b.cx + b.r * 0.15, b.cy + b.r * 0.05);
      ctx.lineTo(b.cx + b.r * 0.35, b.cy + b.r * 0.05);
      ctx.closePath();
      ctx.fill();
    } else if (name === 'shoot') {
      ctx.beginPath();
      ctx.arc(b.cx, b.cy, b.r * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c04080';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(b.cx, b.cy, b.r * 0.4, b.r * 0.17, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(b.cx, b.cy, b.r * 0.4, b.r * 0.17, Math.PI / 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(b.cx, b.cy, b.r * 0.4, b.r * 0.17, -Math.PI / 3, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

export function render() {
  const { W, H, time, shake } = world;
  const sx = (Math.random() - 0.5) * shake;
  const sy = (Math.random() - 0.5) * shake;
  ctx.save();
  ctx.translate(sx, sy);

  const t = Math.min(1, world.score / 4000);
  const grd = ctx.createLinearGradient(0, 0, 0, H);
  grd.addColorStop(0, lerpColor('#1a0d3e', '#0d3e1a', t));
  grd.addColorStop(1, lerpColor('#4a2a7a', '#2a4a7a', t));
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, W, H);

  for (const s of world.stars) {
    const py = ((s.y + world.cameraY * s.depth * -1) % (H * 4) + H * 4) % (H * 4);
    if (py > H + 5) continue;
    const tw = 0.5 + 0.5 * Math.sin(time * 0.05 + s.twinkle);
    ctx.fillStyle = `rgba(255,255,255,${(0.3 + s.depth * 0.5) * tw})`;
    ctx.beginPath();
    ctx.arc(s.x, py, s.size, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  ctx.globalAlpha = 0.4;
  ctx.fillStyle = '#fff0c0';
  const mx = W * 0.8;
  const my = 100 + (world.cameraY * 0.05) % 200;
  ctx.beginPath();
  ctx.arc(mx, my, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(150,130,80,0.6)';
  ctx.beginPath();
  ctx.arc(mx + 8, my - 5, 6, 0, Math.PI * 2);
  ctx.arc(mx - 12, my + 8, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(0, -world.cameraY);

  for (const plat of world.platforms) {
    if (plat.y + plat.h < world.cameraY - 20) continue;
    if (plat.y > world.cameraY + H + 20) continue;
    const platHue = Math.min(1, Math.abs(plat.y) / 4000);
    ctx.fillStyle = plat.ground ? '#3a2a5a' : lerpColor('#5a3a8a', '#3a8a5a', platHue);
    ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
    ctx.fillStyle = plat.ground ? '#5a4a7a' : lerpColor('#7a5aaa', '#5aaa7a', platHue);
    ctx.fillRect(plat.x, plat.y, plat.w, 4);
  }

  for (const e of world.enemies) {
    const desc = Enemies.get(e.type);
    if (desc) desc.render(ctx, e);
  }
  if (world.boss) {
    const desc = Bosses.get(world.boss.type);
    if (desc) desc.render(ctx, world.boss);
  }

  drawBullets();
  drawEBullets();

  for (const pk of world.pickups) drawPickup(pk);

  if (world.player && world.player.powerup) {
    const pl = world.player;
    const blink = pl.invuln > 0 && pl.powerup !== 'catnip' && Math.floor(pl.invuln / 4) % 2 === 0;
    if (!blink) {
      ctx.save();
      ctx.translate(pl.x, pl.y);
      const auraCol = { catnip: '#b070ff', laser: '#ff4040', feather: '#ff80c0' }[pl.powerup];
      ctx.fillStyle = auraCol;
      ctx.globalAlpha = 0.22 + 0.14 * Math.sin(time * 0.18);
      ctx.beginPath();
      ctx.arc(0, 0, 19 + Math.sin(time * 0.12) * 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      for (let i = 0; i < 4; i++) {
        const a = time * 0.06 + (i / 4) * Math.PI * 2;
        const r = 18;
        ctx.fillStyle = auraCol;
        ctx.globalAlpha = 0.7;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * r, Math.sin(a) * r, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.restore();
    }
  }

  if (world.player) drawPlayer(ctx, world.player, time);

  for (const pt of world.particles) {
    ctx.fillStyle = pt.color;
    ctx.globalAlpha = Math.min(1, pt.life / pt.maxLife);
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  // HUD
  ctx.fillStyle = 'white';
  ctx.font = 'bold 22px sans-serif';
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  ctx.fillText(`${world.score}m`, 14, 12);
  ctx.font = '11px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.fillText(`best ${world.high}m`, 14, 38);

  if (world.player) {
    for (let i = 0; i < world.player.maxHp; i++) {
      const x = W - 14 - (i + 1) * 20;
      drawHeart(x, 14, 16, i < world.player.hp);
    }
    if (world.player.powerup) {
      const barW = 80, barH = 5;
      const barX = W - 14 - barW;
      const barY = 38;
      const col = { catnip: '#b070ff', laser: '#ff4040', feather: '#ff80c0' }[world.player.powerup];
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(barX, barY, barW, barH);
      ctx.fillStyle = col;
      ctx.fillRect(barX, barY, barW * (world.player.powerupTime / 300), barH);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(barX - 8, barY + 2.5, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (world.boss) {
    const barW = W - 80, barH = 12;
    const barX = 40, barY = 64;
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(barX, barY, barW, barH);
    ctx.fillStyle = '#ff4060';
    ctx.fillRect(barX, barY, barW * (world.boss.hp / world.boss.maxHp), barH);
    ctx.strokeStyle = 'white';
    ctx.lineWidth = 2;
    ctx.strokeRect(barX, barY, barW, barH);
    ctx.fillStyle = 'white';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(world.boss.name, W / 2, barY - 16);
  }

  if (world.bossWarning > 0) {
    const a = (world.bossWarning < 30) ? world.bossWarning / 30 : 1;
    ctx.globalAlpha = a * (0.6 + 0.4 * Math.sin(time * 0.4));
    ctx.fillStyle = '#ff4060';
    ctx.font = 'bold 38px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('! BOSS !', W / 2, H * 0.3);
    ctx.globalAlpha = 1;
  }

  drawButtons();

  if (world.state === 'dead') {
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'white';
    ctx.textAlign = 'center';
    ctx.font = 'bold 32px sans-serif';
    ctx.fillText('Kitty Down!', W / 2, H / 2 - 70);
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(`${world.score}m`, W / 2, H / 2 - 30);
    ctx.font = '14px sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.fillText(`best: ${world.high}m`, W / 2, H / 2 - 4);
    const a = 0.5 + 0.5 * Math.sin(time * 0.1);
    ctx.globalAlpha = a;
    ctx.fillStyle = 'white';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('tap to retry', W / 2, H / 2 + 50);
    ctx.globalAlpha = 1;
  }

  ctx.restore();
}
