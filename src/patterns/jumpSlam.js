import { Patterns } from '../engine/registry.js';

Patterns.register('jumpSlam', {
  factory(params) {
    return { type: 'jumpSlam', jumpVy: -11, shockwaveCount: 2, ...params };
  },
});

export function jumpSlam(params = {}) {
  return { type: 'jumpSlam', jumpVy: -11, shockwaveCount: 2, ...params };
}
