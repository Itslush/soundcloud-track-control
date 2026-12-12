// Carry fractional refresh intervals forward (e.g. 60 fps on a 144 Hz display).
export function createFrameLimit() {
  let due = 0,
    previous;
  return (now, limit) => {
    if (limit !== previous) {
      previous = limit;
      due = 0;
    }
    if (!limit) return true;
    if (now + 0.1 < due) return false;
    const period = 1000 / limit;
    due = (due && now - due < period ? due : now) + period;
    return true;
  };
}
