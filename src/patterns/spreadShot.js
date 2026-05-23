import { Patterns } from '../engine/registry.js';

Patterns.register('spreadShot', {
  factory(params) {
    return { type: 'spreadShot', count: 3, spread: 0.22, speed: 4.5, cooldown: 70, ...params };
  },
});

export function spreadShot(params = {}) {
  return { type: 'spreadShot', count: 3, spread: 0.22, speed: 4.5, cooldown: 70, ...params };
}
