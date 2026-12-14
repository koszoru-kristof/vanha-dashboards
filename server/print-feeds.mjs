/** Two fixed, read-only sources for Living prints, shared by Vite and the
 * home server. Only the small derived series goes to the display. */
export function helsinkiDepartures(trains) {
  const departures = [];
  for (const train of trains) {
    if (train.cancelled || !train.commuterLineID) continue;
    const rows = train.timeTableRows;
    const i = rows.findIndex(r => r.stationShortCode === 'LPV' && r.type === 'DEPARTURE'
      && r.commercialStop && !r.cancelled && !r.actualTime);
    if (i < 0 || !rows.slice(i + 1).some(r => r.stationShortCode === 'HKI' && r.type === 'ARRIVAL' && !r.cancelled)) continue;
    const stop = rows[i];
    const time = Date.parse(stop.liveEstimateTime || stop.scheduledTime);
    if (Number.isFinite(time)) departures.push({ time, line: train.commuterLineID });
  }
  return departures.sort((a, b) => a.time - b.time);
}

export function planetaryKp(rows) {
  // SWPC has published both an array of objects and a header + tuples.
  const readings = [];
  for (const row of rows) {
    const [stamp, value] = Array.isArray(row) ? row : [row.time_tag, row.Kp];
    if (!stamp || value == null || value === '') continue;
    const time = Date.parse(stamp.endsWith('Z') ? stamp : stamp + 'Z');
    const kp = Number(value);
    if (Number.isFinite(time) && kp >= 0 && kp <= 9) readings.push({ time, kp });
  }
  if (!readings.length) throw new Error('Empty Kp series');
  return readings.sort((a,b) => a.time - b.time).slice(-8);
}

const feeds = new Map([
  ['/api/prints/rail', {
    url: 'https://rata.digitraffic.fi/api/v1/live-trains/station/LPV?minutes_before_departure=90&minutes_after_departure=0&minutes_before_arrival=0&minutes_after_arrival=0&train_categories=Commuter',
    headers: { 'Digitraffic-User': 'EspooFlat/LivingPrints', 'Accept-Encoding': 'gzip' },
    parse: helsinkiDepartures, ttl: 30e3,
  }],
  ['/api/prints/kp', {
    url: 'https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json',
    parse: planetaryKp, ttl: 10 * 60e3,
  }],
]);

async function refresh(feed) {
  const response = await fetch(feed.url, { headers: feed.headers, signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const rows = feed.parse(await response.json());
  feed.updated = Date.now();
  feed.body = JSON.stringify({ rows, updated: feed.updated });
}

// Share in-flight requests and never substitute an old train list on failure.
export async function servePrintFeed(req, res, next) {
  const feed = feeds.get(req.url);
  if (!feed) return next();
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json');
  try {
    if (!feed.body || Date.now() - feed.updated >= feed.ttl) {
      feed.pending ??= refresh(feed).finally(() => { feed.pending = null; });
      await feed.pending;
    }
    res.end(feed.body);
  } catch (error) {
    console.warn(req.url, error.message);
    res.statusCode = 502;
    res.end('{"error":"Feed unavailable"}');
  }
}
