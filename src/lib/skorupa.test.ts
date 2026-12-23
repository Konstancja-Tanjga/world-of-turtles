import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BRZEZNE, DUZE, plama, type Punkt } from './skorupa.ts';

const pole = (p: Punkt[]) =>
  Math.abs(p.reduce((s, [x, y], i) => s + x * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * y, 0) / 2);

test('the shell has a scute for each module and each species', () => {
  assert.equal(DUZE.length, 13);
  assert.equal(BRZEZNE.length, 24);
});

test('the large scutes cover the inside of the shell without gaps or overlaps', () => {
  const srodek: Punkt[] = BRZEZNE.flatMap((t) => t.punkty.slice(7).toReversed().slice(0, -1));
  const suma = DUZE.reduce((s, t) => s + pole(t.punkty), 0);
  assert.ok(Math.abs(suma / pole(srodek) - 1) < 0.01, `${suma} vs ${pole(srodek)}`);
});

test('the shell is symmetrical', () => {
  for (const [lewa, prawa] of [[0, 2], [3, 5], [6, 8], [9, 11]]) {
    assert.ok(Math.abs(600 - DUZE[lewa].srodek[0] - DUZE[prawa].srodek[0]) < 0.3);
    assert.ok(Math.abs(DUZE[lewa].srodek[1] - DUZE[prawa].srodek[1]) < 0.3);
  }
});

test('the blotches are the same every time', () => {
  assert.equal(plama(DUZE[0], 3, 0.6), plama(DUZE[0], 3, 0.6));
  assert.notEqual(plama(DUZE[0], 3, 0.6), plama(DUZE[0], 4, 0.6));
});
