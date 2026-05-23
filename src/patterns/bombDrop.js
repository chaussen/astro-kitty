import { Patterns } from '../engine/registry.js';

Patterns.register('bombDrop', {
  factory(params) {
    return { type: 'bombDrop', cooldown: 50, cooldownVariance: 20, ...params };
  },
});

export function bombDrop(params = {}) {
  return { type: 'bombDrop', cooldown: 50, cooldownVariance: 20, ...params };
}
