import test from 'node:test';
import assert from 'node:assert/strict';
import { formatEditableNumber, normalizeEditableNumber, parseEditableNumber } from '../src/utils/numberInput.ts';

test('empty numeric text normalizes to zero on commit', () => {
  assert.equal(parseEditableNumber('', 'integer'), null);
  assert.equal(normalizeEditableNumber('', 'integer'), 0);
  assert.equal(formatEditableNumber(0, 'integer'), '0');
});

test('decimal mode preserves fractional input', () => {
  assert.equal(parseEditableNumber('12.5', 'decimal'), 12.5);
  assert.equal(formatEditableNumber(12.5, 'decimal'), '12.5');
});
