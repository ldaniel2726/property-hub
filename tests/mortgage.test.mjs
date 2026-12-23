import test from 'node:test';
import assert from 'node:assert/strict';
import { monthlyPayment } from '../src/lib/mortgage.js';

test('fixed monthly payments handle zero principal and interest', () => {
  assert.equal(monthlyPayment(250000, 50000, 6, 30).toFixed(2), '1199.10');
  assert.equal(monthlyPayment(120000, 0, 0, 10), 1000);
  assert.equal(monthlyPayment(120000, 120000, 6, 10), 0);
  for (const args of [[1,2,0,1],[1,0,NaN,1],[1,0,-1,1],[1,0,0,0],[1,0,0,2.1]])
    assert.equal(monthlyPayment(...args), null);
});
