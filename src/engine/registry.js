function makeRegistry() {
  const m = new Map();
  return {
    register(id, descriptor) {
      if (m.has(id)) console.warn(`Registry: overwriting ${id}`);
      m.set(id, Object.freeze({ ...descriptor, id }));
    },
    get(id) { return m.get(id); },
    all() { return Array.from(m.values()); },
    pick(i) { const a = this.all(); return a[i % a.length]; },
  };
}

export const Bosses   = makeRegistry();
export const Enemies  = makeRegistry();
export const Pickups  = makeRegistry();
export const Patterns = makeRegistry();
