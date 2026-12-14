import test from 'node:test';
import assert from 'node:assert/strict';
import { scenarioContext } from '../scenarios.js';
import { PRINT_PRESETS } from './presets.js';

const at = (name, minute) => scenarioContext(name, {}, PRINT_PRESETS, minute);

test('scrubbing keeps the same forecast at a given instant', () => {
  for (const id of Object.keys(PRINT_PRESETS)) {
    const morning = at(id, 0), evening = at(id, 18 * 60);
    assert.equal(morning.now, '00:00');
    assert.equal(evening.now, '18:00');
    const next = evening.forecast.at(evening.nowMs);
    assert.deepEqual(next, morning.forecast.at(next.t));
    assert.equal(morning.prices.at(evening.nowMs), evening.prices.at(evening.nowMs));
    assert.equal(at(id, 1439).now, '23:59');
  }
});

test('the October storm arrives in the evening and resetting restores the snapshot', () => {
  const early = at('storm', 8 * 60), late = at('storm', 18 * 60);
  assert.equal(early.forecast.at(early.nowMs).mm, 0);
  assert.ok(late.forecast.at(late.nowMs).mm > 3);
  assert.ok(late.prices.at(late.nowMs) > early.prices.at(early.nowMs));
  assert.equal(at('storm').now, '17:40');
});
