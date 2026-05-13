import test from 'node:test';
import assert from 'node:assert/strict';
import { moveItemInArray } from '../src/utils/reorder.ts';

test('moveItemInArray moves one item without mutating the input array', () => {
  const input = ['a', 'b', 'c', 'd'];
  const result = moveItemInArray(input, 1, 3);

  assert.deepEqual(result, ['a', 'c', 'd', 'b']);
  assert.deepEqual(input, ['a', 'b', 'c', 'd']);
});
