import test from 'node:test'
import assert from 'node:assert/strict'
import { grade, squareQuestion, testClaim } from '../dist/lessons/practice.js'

test('require an expanded square, permitting any term order', () => {
  const q = squareQuestion(2, 3)
  for (const answer of ['9+12x+4x²', '4x²+12x+9', '(12*x+9)+4*x^2', '4x²+9+12x', '9+x*12+x²*4']) {
    assert.equal(grade(q.target, answer).status, 'correct', answer)
  }
  for (const answer of [
    '(2x+3)²',
    '(2x+3)(2x+3)',
    '4x²+6x+6x+9',
    '4x(x+3)+9',
    '4x²+12x+3²',
    '4x²+12x+9+0x²',
  ]) {
    assert.equal(grade(q.target, answer).status, 'equivalent', answer)
  }
  assert.equal(grade(q.target, '4x²+9').status, 'different')
  for (const answer of ['x/2', '4x²+', '4x²+12x+9=0', 'x\nx', 'x^5'])
    assert.equal(grade(q.target, answer).status, 'invalid')
})
test('check a proposed counterexample independently of the expansion', () => {
  const q = squareQuestion(2, 3)
  assert.equal(testClaim(q, ''), null)
  assert.deepEqual(testClaim(q, '0'), { x: 0n, left: 9n, right: 9n })
  assert.deepEqual(testClaim(q, '2'), { x: 2n, left: 49n, right: 25n })
  assert.deepEqual(testClaim(q, '-1'), { x: -1n, left: 1n, right: 13n })
  for (const x of ['0.5', '-21', 'x', '21']) assert.equal(typeof testClaim(q, x), 'string')
})

test('factorisation requires two linear factors, in either order', () => {
  for (const answer of ['(x-5)(x+5)', '(x+5)(x−5)', '(-x+5)(-x-5)', '-(5-x)(x+5)']) {
    assert.equal(grade('x²−25', answer, 'factor').status, 'correct', answer)
  }
  for (const answer of ['x²−25', '1*(x²−25)', 'x*x-5*5'])
    assert.equal(grade('x²−25', answer, 'factor').status, 'equivalent')
  assert.equal(grade('x²−25', '(x-5)²', 'factor').status, 'different')
})
