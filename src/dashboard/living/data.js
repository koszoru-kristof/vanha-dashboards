import { scenarioContext } from '../scenarios.js';
import { previewLights } from './windows.js';
import { PRINT_PRESETS, presetHome } from './presets.js';

// The dashboard already ticks every four seconds. Check expiry only while
// a live gallery or relevant standalone print is visible.
function feed(id, interval) {
  if (import.meta.env?.MODE === 'showcase') return () => undefined;
  let due = 0, latest;
  return () => {
    if (Date.now() >= due) {
      due = Date.now() + interval;
      fetch('/api/prints/' + id, { signal: AbortSignal.timeout(13000) })
        .then(res => res.ok ? res.json() : null)
        .then(data => { latest = data; })
        .catch(() => { latest = null; });
    }
    return latest;
  };
}
const rail = feed('rail', 30000);
const space = feed('kp', 10 * 60000);

export function previewMinute(value) {
  return /^\d{1,4}$/.test(value) && Number(value) < 1440 ? Number(value) : null;
}

export function printContext(scenario, base, lights, only, minute = null) {
  if (Object.hasOwn(PRINT_PRESETS, scenario)) {
    const { home, kp, direction, trains } = PRINT_PRESETS[scenario];
    const ctx = scenarioContext(scenario, previewLights(presetHome(base, home), lights), PRINT_PRESETS, minute);
    const now = ctx.nowMs;
    const departures = trains.map((min, i) => ({ line: ['A', 'U', 'A'][i], time: now + min * 60000 }));
    return { ...ctx, kp, direction, departures };
  }

  const ctx = previewLights(base, lights);
  const now = ctx.nowMs;
  const direction = ctx.forecast.at(now)?.direction ?? null;
  const magnetic = (!only || ['fox','field','atlas','lanterns'].includes(only)) && space()?.rows.findLast(r => r.time <= now && now - r.time < 6 * 3600000);
  const timetable = (!only || only === 'train') && rail();
  // A frozen ?at= clock must not convert real departures to fake countdowns.
  const current = timetable && Math.abs(now - timetable.updated) < 90000;
  const departures = current ? timetable.rows.filter(r => r.time > now).slice(0, 3) : null;
  return { ...ctx, direction, kp: magnetic?.kp ?? null, departures };
}
