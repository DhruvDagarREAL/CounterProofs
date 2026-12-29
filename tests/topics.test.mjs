import test from 'node:test'
import assert from 'node:assert/strict'
import { labs, readings, valuesAt, matches } from '../dist/lessons/topics.js'

for (const [topic, lab] of Object.entries(labs)) {
  test(topic + ' compares the original rule and repair across its whole slider', () => {
    assert.equal(matches(topic, lab.start), true)
    assert.equal(matches(topic, lab.witness), false)
    for (let i = 0; i <= Math.round((lab.max - lab.min) / lab.step); i++) {
      const t = Number((lab.min + lab.step * i).toFixed(1))
      const [a, b] = valuesAt(topic, t)
      const result = readings(topic, t)
      assert.equal(result.same, Math.abs(a - b) < 1e-12, 'same at ' + t)
      assert.equal(result.left === result.right, result.same, 'rounded values at ' + t)
      const [left, right] = valuesAt(topic, t, true)
      assert.ok(Math.abs(left - right) < 1e-12, 'repaired at ' + t)
      const fixed = readings(topic, t, true)
      assert.equal(fixed.left, fixed.right)
    }
  })
}
test('classic counterexamples and near matches', () => {
  assert.deepEqual(readings('Functions', 2), { left: '9', right: '5', same: false })
  assert.deepEqual(readings('Geometry', 4), { left: '5', right: '7', same: false })
  assert.deepEqual(readings('Sine', 90), { left: '0', right: '2', same: false })
  assert.deepEqual(readings('Cosine', 60), { left: '0.5', right: '−0.5', same: false })
  assert.notEqual(readings('Sine', 1).left, readings('Sine', 1).right)
})
