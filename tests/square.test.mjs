import test from 'node:test'
import assert from 'node:assert/strict'
import { interpret, evaluateTree } from '../dist/math/index.js'
import { squareLesson, areas, patchedTrial, checkRepair } from '../dist/lessons/square.js'

const get = (left, right) => squareLesson(interpret(left), interpret(right))
const sample = get('(x+3)²', 'x²+9')

test('require the editable square form and the exact two-square polynomial', () => {
  for (const [left, right] of [
    ['(4x+3)²', '16x²+9'],
    ['(x+7)²', 'x²+49'],
    ['(x+0)²', 'x²'],
    ['(0x+1)²', '1'],
    ['(x-3)²', 'x²+9'],
    ['(x+3)²', 'x²+6x+9'],
    ['(x+3)²', 'x²+9+12'],
    ['(x+3)²', 'x²+9+x(x-2)'],
    ['(x+3)²', 'x²+10'],
    ['x²+6x+9', 'x²+9'],
    ['(x+3)(x+3)', 'x²+9'],
    ['x³+x', 'x³'],
    ['(x+3)³', 'x²+9'],
  ])
    assert.equal(get(left, right), null, left + ' vs ' + right)
  assert.equal(get('((2×x + 3)^2)', '9+4x²+x-x').a, 2)
  for (const x of [-2, 11, 1.5, NaN]) assert.equal(areas(sample, x), null)
})

test('all 198 diagram layouts and their exact repairs agree with independent substitution', () => {
  let cases = 0
  for (let a = 1; a <= 3; a++)
    for (let b = 1; b <= 6; b++) {
      const lesson = get('(' + a + 'x+' + b + ')²', b * b + '+' + a * a + 'x²')
      assert.deepEqual([lesson.a, lesson.b], [a, b])
      const repair = checkRepair(lesson, 2 * a * b + 'x')
      assert.equal(repair.status, 'verified')
      for (let x = 0; x <= 10; x++) {
        const m = areas(lesson, x)
        const at = BigInt(x)
        assert.equal(m.width, a * x)
        assert.equal(m.side, a * x + b)
        assert.equal(m.strip, a * x * b)
        assert.equal(BigInt(m.total), evaluateTree(lesson.left.tree, at))
        assert.equal(BigInt(m.variable + m.constant), evaluateTree(lesson.right.tree, at))
        assert.equal(m.total, m.variable + m.constant + 2 * m.strip)
        assert.equal(patchedTrial(lesson, repair.patch, at).residual, 0n)
        const constant = checkRepair(lesson, String(2 * m.strip))
        assert.equal(constant.status, 'different')
        assert.equal(patchedTrial(lesson, constant.patch, at).residual, 0n)
        const { x: w, left, right } = constant.witness
        assert.notEqual(left, right)
        assert.equal(left, evaluateTree(lesson.left.tree, w))
        assert.equal(right, evaluateTree(lesson.right.tree, w) + BigInt(2 * m.strip))
        cases++
      }
    }
  assert.equal(cases, 198)
})

test('repair drafts are isolated and checked at all powers', () => {
  for (const draft of ['12=12', '6x=0', 'x^5', '', 'x/2', 'x+', 'x'.repeat(121), '6x\n0']) {
    assert.equal(checkRepair(sample, draft).status, 'error', draft)
  }
  for (const draft of ['6x', '3x+3x', '2(3x)', 'x²+6x-x²', '+6x'])
    assert.equal(checkRepair(sample, draft).status, 'verified')
  const patch = checkRepair(sample, '12')
  assert.deepEqual(patch.witness, { x: 1n, left: 16n, right: 22n, residual: -6n })
  assert.equal(patchedTrial(sample, patch.patch, 3n).residual, 6n)
  const trap = checkRepair(sample, '6x+(x-1)(x-2)(x-3)(x-4)')
  assert.equal(trap.witness.x, 5n)
})
