import test from 'node:test';
import assert from 'node:assert/strict';
import { helsinkiDepartures, planetaryKp } from './print-feeds.mjs';

test('eastbound departures use estimates and omit stops a passenger cannot board', () => {
  const stop = {
    stationShortCode: 'LPV', type: 'DEPARTURE', commercialStop: true,
    scheduledTime: '2026-12-14T08:00:00Z',
  };
  const arrival = { stationShortCode: 'HKI', type: 'ARRIVAL' };
  const service = (line, patch = {}) => ({ commuterLineID: line, timeTableRows: [{...stop, ...patch}, arrival] });
  const delayed = '2026-12-14T08:14:00Z';
  const trains = [
    service('A', { liveEstimateTime: delayed }),
    { ...service('A'), cancelled: true },
    service('A', { actualTime: stop.scheduledTime }),
    service('A', { commercialStop: false }),
    service('A', { cancelled: true }),
    { commuterLineID: 'A', timeTableRows: [arrival, stop] },
    service('U'),
  ];
  assert.deepEqual(helsinkiDepartures(trains), [
    { time: Date.parse(stop.scheduledTime), line: 'U' },
    { time: Date.parse(delayed), line: 'A' },
  ]);
});

test('both NOAA formats use UTC and distinguish zero from missing readings', () => {
  const expected = [{ time: Date.parse('2026-12-14T12:00:00Z'), kp: 0 }];
  assert.deepEqual(planetaryKp([{ time_tag: '2026-12-14T12:00:00', Kp: 0 }]), expected);
  assert.deepEqual(planetaryKp([['time_tag', 'Kp'], ['2026-12-14 12:00:00', '0']]), expected);
  assert.throws(() => planetaryKp([{time_tag: '2026-12-14T12:00:00', Kp: null}]), /Empty/);
});
