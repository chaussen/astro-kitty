import { ensureAudio } from './audio.js';

export const input = {
  left: false, right: false, jumpHeld: false, jumpPressed: false, shootHeld: false,
};

export let buttons = {};

export function setupButtons(W, H) {
  const r = Math.min(44, W * 0.085);
  const m = 16;
  const cy = H - m - r;
  buttons = {
    left:  { cx: m + r, cy, r },
    right: { cx: m + r * 3 + 18, cy, r },
    shoot: { cx: W - m - r * 3 - 18, cy, r, color: '#ff80c0' },
    jump:  { cx: W - m - r, cy, r, color: '#80c8ff' },
  };
  return buttons;
}

function hitBtn(x, y) {
  for (const [n, b] of Object.entries(buttons)) {
    const dx = x - b.cx, dy = y - b.cy;
    if (dx * dx + dy * dy < b.r * b.r * 1.7) return n;
  }
  return null;
}

function pressBtn(n) {
  if (!n) return;
  if (n === 'left') input.left = true;
  else if (n === 'right') input.right = true;
  else if (n === 'jump') { if (!input.jumpHeld) input.jumpPressed = true; input.jumpHeld = true; }
  else if (n === 'shoot') input.shootHeld = true;
}

const touchMap = new Map();

function releaseBtn(n, exceptId) {
  if (!n) return;
  for (const [id, v] of touchMap) {
    if (id !== exceptId && v === n) return;
  }
  if (n === 'left') input.left = false;
  else if (n === 'right') input.right = false;
  else if (n === 'jump') input.jumpHeld = false;
  else if (n === 'shoot') input.shootHeld = false;
}

function handleTouch(touches, type, canvas, getState, onRestart) {
  const rect = canvas.getBoundingClientRect();
  for (const t of touches) {
    const x = t.clientX - rect.left, y = t.clientY - rect.top;
    if (type === 'start') {
      const n = hitBtn(x, y);
      if (n) { touchMap.set(t.identifier, n); pressBtn(n); }
      else if (getState() === 'dead') onRestart();
    } else if (type === 'move') {
      const newN = hitBtn(x, y);
      const oldN = touchMap.get(t.identifier);
      if (newN !== oldN) {
        if (oldN) { touchMap.delete(t.identifier); releaseBtn(oldN, t.identifier); }
        if (newN) { touchMap.set(t.identifier, newN); pressBtn(newN); }
      }
    } else if (type === 'end') {
      const n = touchMap.get(t.identifier);
      touchMap.delete(t.identifier);
      releaseBtn(n, t.identifier);
    }
  }
}

let mouseBtn = null;

export function initInput(canvas, getState, onRestart) {
  canvas.addEventListener('touchstart', (e) => {
    e.preventDefault(); ensureAudio();
    handleTouch(e.changedTouches, 'start', canvas, getState, onRestart);
  }, { passive: false });
  canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    handleTouch(e.changedTouches, 'move', canvas, getState, onRestart);
  }, { passive: false });
  canvas.addEventListener('touchend', (e) => {
    e.preventDefault();
    handleTouch(e.changedTouches, 'end', canvas, getState, onRestart);
  }, { passive: false });
  canvas.addEventListener('touchcancel', (e) => {
    e.preventDefault();
    handleTouch(e.changedTouches, 'end', canvas, getState, onRestart);
  }, { passive: false });

  canvas.addEventListener('mousedown', (e) => {
    ensureAudio();
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left, y = e.clientY - rect.top;
    const n = hitBtn(x, y);
    if (n) { mouseBtn = n; touchMap.set('mouse', n); pressBtn(n); }
    else if (getState() === 'dead') onRestart();
  });
  canvas.addEventListener('mousemove', (e) => {
    if (!mouseBtn) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left, y = e.clientY - rect.top;
    const n = hitBtn(x, y);
    if (n !== mouseBtn) {
      touchMap.delete('mouse');
      releaseBtn(mouseBtn, 'mouse');
      mouseBtn = n;
      if (n) { touchMap.set('mouse', n); pressBtn(n); }
    }
  });
  window.addEventListener('mouseup', () => {
    if (mouseBtn) { touchMap.delete('mouse'); releaseBtn(mouseBtn, 'mouse'); mouseBtn = null; }
  });

  window.addEventListener('keydown', (e) => {
    ensureAudio();
    if (e.repeat) return;
    const k = e.key.toLowerCase();
    if (k === 'arrowleft' || k === 'a') input.left = true;
    if (k === 'arrowright' || k === 'd') input.right = true;
    if (k === ' ' || k === 'arrowup' || k === 'w') { if (!input.jumpHeld) input.jumpPressed = true; input.jumpHeld = true; }
    if (k === 'x' || k === 'j' || k === 'f' || k === 'z') input.shootHeld = true;
    if ((k === 'r' || k === 'enter') && getState() === 'dead') onRestart();
  });
  window.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    if (k === 'arrowleft' || k === 'a') input.left = false;
    if (k === 'arrowright' || k === 'd') input.right = false;
    if (k === ' ' || k === 'arrowup' || k === 'w') input.jumpHeld = false;
    if (k === 'x' || k === 'j' || k === 'f' || k === 'z') input.shootHeld = false;
  });
}
