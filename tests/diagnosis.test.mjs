import test from 'node:test'
import assert from 'node:assert/strict'
import { grade } from '../dist/lessons/practice.js'
import { diagnose } from '../dist/lessons/diagnosis.js'
import { check, evaluateTree } from '../dist/math/index.js'

const examples = [
  ['cross', '(2x+3)²', '9+4*x^2', '9x²+12x+4'],
  ['cross', '(x−4)²', 'x²−4x+16', '9x²+12x+4'],
  ['cross', '(x+3)(x+2)', 'x²+6', '9x²+12x+4'],
  ['distribution', '3(x−4)', '3x−4', '8x−12'],
  ['distribution', '(2+x)×5', '10+x', '8x−12'],
  ['sign', '(x−3)²', 'x²+6x+9', '−3x+12'],
  ['sign', '−(x+2)', '−x+2', '−3x+12'],
  ['exponent', '(2x)^3', '2x³', '27x³'],
  ['exponent', 'x²*x', 'x²', '27x³'],
  ['exponent', 'x³', '3x', '27x³'],
  ['exponent', '(x−2)³', 'x³−8', '27x³'],
  ['squares', 'x²−25', '(x−5)²', '(x−7)(x+7)', 'factor'],
  ['squares', '(x−3)²', 'x²−9', '(x−7)(x+7)'],
  ['factor', 'x²−25', '(x−2)(x+5)', '(x+2)(x+5)', 'factor'],
  ['collect', '(2x+3)²', '4x²+6x+9+6x', '2x²+7x'],
  ['partial', '(2x+3)²', '4x(x+3)+9', 'x²+8x+12'],
  ['partial', '(x+2)(x+6)', '(x+2)(x+6)', 'x²−3x−4'],
]

for (const [kind, target, answer, solution, form] of examples) {
  test(kind + ' · ' + target + ' → ' + answer, () => {
    const result = grade(target, answer, form)
    const data = result.diagnosis
    assert.equal(data?.kind, kind)
    assert.deepEqual(grade(target, answer, form), result)
    assert.ok(data.explanation && data.correction)
    const equivalent = ['collect', 'partial'].includes(kind)
    assert.equal(result.status, equivalent ? 'equivalent' : 'different')
    assert.equal(data.evidence, equivalent ? 'form' : 'different')
    if (!equivalent) assert.deepEqual(data.pair.map(e => e.source), [target, answer])
    const { x, left, right } = data.witness
    assert.notEqual(left, right)
    assert.equal(evaluateTree(data.pair[0].tree, x), left)
    assert.equal(evaluateTree(data.pair[1].tree, x), right)
    assert.equal(check(data.target + '=' + target).status, 'different')
    assert.equal(grade(data.target, solution, data.task === 'Factor' ? 'factor' : 'expand').status, 'correct')
  })
}

test('only the first broken rewrite is diagnosed', () => {
  const result = check('(x+2)²=(x+2)(x+2)=x²+4=x/2')
  assert.equal(diagnose(result).kind, 'cross')
  assert.deepEqual(diagnose(result).pair.map(e => e.source), ['(x+2)(x+2)', 'x²+4'])
})

test('abstains on unsupported, correct and unexplained answers', () => {
  for (const answer of ['x/2', 'x+', 'x²+6x+9', 'x²+7x+9', '0', 'x²+8', 'x^4'])
    assert.equal(grade('(x+3)²', answer).diagnosis, undefined)
  assert.equal(grade('x²−25', 'x²−25', 'factor').diagnosis, undefined)
})

test('signed square and distribution families retain their diagnoses under reordering', () => {
  for (let a = 2; a <= 5; a++) {
    for (let b = -6; b <= 6; b++) {
      if (!b) continue
      const base = '(' + a + 'x+(' + b + '))'
      const target = base + '²'
      const ends = b*b + '+' + a*a + 'x²'
      assert.equal(grade(target, ends).diagnosis.kind, 'cross')
      assert.equal(grade(target, ends + '+' + a*b + 'x').diagnosis.kind, 'cross')
      assert.equal(grade(target, ends + '+' + (-2*a*b) + 'x').diagnosis.kind, 'sign')
      assert.equal(grade(target, ends + '+' + 2*a*b + 'x').status, 'correct')
      assert.equal(grade('3' + base, b + '+' + 3*a + 'x').diagnosis.kind, 'distribution')
    }
  }
})
