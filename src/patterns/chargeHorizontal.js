import { Patterns } from '../engine/registry.js';

Patterns.register('chargeHorizontal', {
  factory(params) {
    return { type: 'chargeHorizontal', speed: 2.5, duration: 90, ...params };
  },
});

export function chargeHorizontal(params = {}) {
  return { type: 'chargeHorizontal', speed: 2.5, duration: 90, ...params };
}
