import { facts, HOUR } from '../posters/common.js';
import { moonPhase } from '../bauhaus/bauhauskit.js';
import { clamp } from './ink.js';

export const tau = 2 * Math.PI;

// Daylight follows local sunrise and sunset. Night has its own continuous
// arc across midnight. Keep the clock in quarter hours for a slow print.
export function season(ctx) {
  const f = facts(ctx);
  const month = f.d.getMonth();
  const quarter = Math.floor(((month + 1) % 12) / 3);
  const name = ['Winter', 'Spring', 'Summer', 'Autumn'][quarter];
  const hour = f.hour + Math.floor(f.d.getMinutes() / 15) / 4;
  const now = f.now - f.now % (HOUR / 4);
  const rise = f.sun?.rise ?? now + (6 - hour) * HOUR;
  const set = f.sun?.set ?? now + (18 - hour) * HOUR;
  const length = set - rise;
  const night = now < rise || now >= set;
  const arc = night ? (now - set + (now < rise ? 24 * HOUR : 0)) / (24 * HOUR - length)
    : (now - rise) / length;
  const height = Math.sin(arc * Math.PI);
  const wind = clamp((f.wind ?? 0) / 15);
  const flip = ctx.direction != null && ctx.direction < 180 ? -1 : 1;
  const moon = moonPhase(now).p;
  const light = night ? 0 : height * (f.wet || f.fog ? .24 : f.sky === 'cloudy' ? .48 : 1);
  return { ...f, quarter, name, hour, arc, night, height, light, wind, flip, moon,
    clock: tau * hour / 24, longDay: clamp((length / HOUR - 6) / 13) };
}
