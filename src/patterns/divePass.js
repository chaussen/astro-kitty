import { Patterns } from '../engine/registry.js';

Patterns.register('divePass', {
  factory(params) {
    return { type: 'divePass', speed: 2, interval: 300, ...params };
  },
});

export function divePass(params = {}) {
  return { type: 'divePass', speed: 2, interval: 300, ...params };
}
