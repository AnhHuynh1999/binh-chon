import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CODE_ALPHABET, newJoinCode, parsePollInput, tally } from './logic.ts'

test('newJoinCode: 6 readable characters', () => {
  for (let i = 0; i < 200; i++) {
    const c = newJoinCode()
    assert.equal(c.length, 6)
    for (const ch of c) assert.ok(CODE_ALPHABET.includes(ch), `${ch} not allowed`)
  }
  assert.ok(!/[01OIL]/.test(CODE_ALPHABET))
})

test('parsePollInput accepts a normal poll and trims', () => {
  const r = parsePollInput('  Ăn gì trưa nay? ', 'Phở\n\n  Bún chả \r\nCơm tấm\n')
  assert.deepEqual(r, { ok: true, question: 'Ăn gì trưa nay?', options: ['Phở', 'Bún chả', 'Cơm tấm'] })
})

test('parsePollInput rejects bad input', () => {
  assert.equal(parsePollInput('', 'A\nB').ok, false)
  assert.equal(parsePollInput('x'.repeat(201), 'A\nB').ok, false)
  assert.equal(parsePollInput('Q', 'Only one').ok, false)
  assert.equal(parsePollInput('Q', 'A\nB\nC\nD\nE\nF\nG').ok, false)
  assert.equal(parsePollInput('Q', 'A\n' + 'x'.repeat(81)).ok, false)
  assert.equal(parsePollInput('Q', 'Phở\nphở').ok, false)
})

test('tally zero-fills and computes percents', () => {
  assert.deepEqual(tally(3, []), { total: 0, counts: [0, 0, 0], percents: [0, 0, 0] })
  const t = tally(3, [
    { option_idx: 0, n: 1 },
    { option_idx: 2, n: 3 }
  ])
  assert.deepEqual(t, { total: 4, counts: [1, 0, 3], percents: [25, 0, 75] })
})
