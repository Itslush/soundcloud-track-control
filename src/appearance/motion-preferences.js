// Follow the OS until the listener explicitly changes an individual effect.
export function motionPreferences(reduced, refresh, persist) {
  const keys = {
    scroll: 'soundcloud.tempo.smoothScroll',
    effects: 'soundcloud.tempo.visualMotion',
  };
  const saved = new Map();
  function read(key) {
    try {
      const value = window.localStorage.getItem(key);
      if (value === 'true' || value === 'false')
        saved.set(key, value === 'true');
      else saved.delete(key);
    } catch {
      saved.delete(key);
    }
  }
  for (const key of Object.values(keys)) read(key);
  return {
    enabled: (name) => saved.get(keys[name]) ?? !reduced?.matches,
    reduced: () => Boolean(reduced?.matches),
    sync(key) {
      if (key === null) saved.clear();
      else if (Object.values(keys).includes(key)) read(key);
      else return;
      refresh();
    },
    set(name, value) {
      if (!Object.hasOwn(keys, name)) return;
      saved.set(keys[name], Boolean(value));
      persist(keys[name], Boolean(value));
      refresh();
    },
  };
}
