import { canvas, ctx, world, restart, update } from './engine/core.js';
import { input, setupButtons, initInput } from './engine/input.js';
import { render } from './engine/render.js';

// Side-effect imports — register all plugins
import './enemies/_index.js';
import './bosses/_index.js';
import './pickups/_index.js';
import './patterns/_index.js';

function resize() {
  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  const maxW = 500;
  world.W = Math.min(window.innerWidth, maxW);
  world.H = window.innerHeight;
  canvas.width = world.W * DPR;
  canvas.height = world.H * DPR;
  canvas.style.width = world.W + 'px';
  canvas.style.height = world.H + 'px';
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  setupButtons(world.W, world.H);
}

window.addEventListener('resize', resize);
window.addEventListener('orientationchange', resize);
resize();

initInput(canvas, () => world.state, restart);

function loop() {
  update(input);
  render();
  requestAnimationFrame(loop);
}

restart();
requestAnimationFrame(loop);
