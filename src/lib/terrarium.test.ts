import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ocen } from './terrarium.ts';

const dobry = { noc: false, mlody: true, lampa: 36, chlodny: 26, wilgotnosc: 57 };

test('good readings raise nothing', () => {
  assert.deepEqual(ocen(dobry).map((r) => r.stan), ['dobrze']);
});

test('the lamp is off at night, so a cold basking spot is fine then', () => {
  assert.deepEqual(ocen({ ...dobry, noc: true, lampa: 22, chlodny: 23 }).map((r) => r.stan), ['dobrze']);
  assert.equal(ocen({ ...dobry, lampa: 22 })[0].stan, 'popraw');
});

test('cold and wet together is one alarm, not two notes', () => {
  assert.deepEqual(ocen({ ...dobry, chlodny: 18, wilgotnosc: 75 }).map((r) => r.stan), ['alarm']);
});

test('a hot cool end is an alarm even when the rest is right', () => {
  assert.equal(ocen({ ...dobry, chlodny: 32 })[0].stan, 'alarm');
});

test('a young tortoise needs damper air than an adult', () => {
  assert.equal(ocen({ ...dobry, wilgotnosc: 45 })[0].stan, 'popraw');
  assert.equal(ocen({ ...dobry, mlody: false, wilgotnosc: 45 })[0].stan, 'dobrze');
});
