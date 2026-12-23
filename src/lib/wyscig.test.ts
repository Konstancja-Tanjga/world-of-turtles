import assert from 'node:assert/strict';
import { test } from 'node:test';
import { czas, nowyKod, poprawKod, trasa } from './wyscig.ts';

const pytania = Array.from({ length: 30 }, (_, i) => ({ pytanie: `p${i}`, odpowiedzi: ['x', `dobra${i}`, 'y'], poprawna: 1 }));
const gatunki = ['a', 'b', 'c', 'd'].map((id) => ({ id, nazwa: `żółw ${id}` }));

test('the same code gives the same course, another code another one', () => {
  assert.deepEqual(trasa('ACDEF', pytania, gatunki), trasa('ACDEF', pytania, gatunki));
  assert.notDeepEqual(trasa('ACDEF', pytania, gatunki), trasa('ACDEH', pytania, gatunki));
});

test('shuffling the answers keeps the right one right', () => {
  const t = trasa('ACDEF', pytania, gatunki);
  assert.equal(t.length, 34);
  for (const p of t) {
    const dobra = p.odpowiedzi[p.poprawna];
    if (p.zdjecie) assert.equal(dobra, `żółw ${p.zdjecie}`);
    else assert.equal(dobra, `dobra${p.pytanie.slice(1)}`);
    assert.equal(new Set(p.odpowiedzi).size, 3);
  }
});

test('codes survive being typed by hand', () => {
  for (let i = 0; i < 50; i++) assert.ok(poprawKod(` ${nowyKod().toLowerCase()} `));
  assert.equal(poprawKod('ABC'), null);
  assert.equal(poprawKod('O0O0O'), null);
});

test('time reads as minutes and seconds', () => {
  assert.equal(czas(65.4), '1:05');
  assert.equal(czas(9), '0:09');
});
