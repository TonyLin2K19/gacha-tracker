import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defaultRules, emptyBaseline, type Track } from '../shared/model.js';
import { moveTrack, orderedTracks } from '../shared/trackOrder.js';

const pools = ['a', 'b', 'c', 'd'].map((id): Track => ({
  id,
  pool: id,
  gameId: 'game',
  account: 'main',
  server: 'TW',
  pityGroup: '',
  rules: defaultRules,
  baseline: emptyBaseline,
}));
const [a, b, c, d] = pools;

test('saved order keeps filtered slots, skips deleted pools and appends new ones', () => {
  const saved = moveTrack(pools, [a, c, d], a, d);
  assert.deepEqual(saved, ['c', 'b', 'd', 'a']);
  assert.deepEqual(orderedTracks([a, b, c, d], saved), [c, b, d, a]);
  assert.deepEqual(
    orderedTracks([a, c, d, { ...b, id: 'new' }], saved).map((t) => t.id),
    ['c', 'd', 'a', 'new'],
  );
  assert.deepEqual(orderedTracks(pools, undefined), pools);
});

test('drag cannot cross game, server or account boundaries', () => {
  for (const change of [{ account: 'other' }, { server: 'JP' }, { gameId: 'second' }]) {
    const other = { ...b, ...change };
    const all = [a, other, c, d];
    assert.equal(moveTrack(all, all, a, other), undefined);
    assert.deepEqual(moveTrack(all, all, d, a), ['d', 'b', 'a', 'c']);
  }
});
