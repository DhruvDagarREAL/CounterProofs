import test from 'node:test'
import assert from 'node:assert/strict'
import { evaluateTree, interpret } from '../dist/math/index.js'
import { grade } from '../dist/lessons/practice.js'
import { generate, skills, startProfile, select, observe, finish, observation } from '../dist/lessons/adaptive.js'

const clean = { status: 'correct', assisted: false }
const initial = () => startProfile('(2x+3)²')

for (const skill of skills) {
  test('generated solutions and counterexamples · ' + skill, () => {
    for (let level = 1; level <= 3; level++) {
      for (let i = 0; i < 24; i++) {
        for (const transfer of [false, true]) {
          const q = generate(skill, level, i, transfer)
          assert.equal(grade(q.target, q.solution, q.form).status, 'correct')
          assert.ok(q.hints.every(text => !text.includes(q.solution)))
          const answer = interpret(q.solution)
          let unequal = false
          for (let x = -5n; x <= 5n; x++) {
            const left = evaluateTree(q.left.tree, x)
            assert.equal(evaluateTree(answer.tree, x), left)
            if (left !== evaluateTree(q.right.tree, x)) unequal = true
          }
          assert.ok(unequal)
        }
      }
    }
  })
}

test('detected patterns are prioritized and reset independently', () => {
  const before = initial()
  const sign = observation(grade('(x+2)²', 'x²-4x+4'), false)
  const after = observe(observe(before, sign), sign)
  assert.equal(after.patterns.sign, 2)
  assert.deepEqual(after.pending, ['sign'])
  assert.equal(select(after).exercise.skill, 'sign')
  const next = observe(after, observation(grade('(x+2)²', 'x²+4'), false))
  assert.equal(select(next).exercise.skill, 'cross')
  assert.deepEqual(initial(), before)
  assert.deepEqual(select(after), select(after))
})

test('guided work cannot level up, only a first unaided fresh transfer can', () => {
  const { exercise, profile } = select(initial())
  const guided = finish(profile, exercise, [clean])
  assert.equal(guided.level, 1)
  const transfer = select(guided, exercise)
  const q = transfer.exercise
  assert.equal(q.transfer, true)
  assert.equal(q.skill, exercise.skill)
  assert.notEqual(q.key, exercise.key)
  const advanced = finish(transfer.profile, q, [clean])
  assert.equal(advanced.level, 2)
  assert.equal(finish(transfer.profile, q, [clean], true).level, 1)
  assert.throws(() => finish(transfer.profile, q, []))
  for (const first of [{...clean, assisted:true}, {status:'different', assisted:false}, {status:'invalid', assisted:false}]) {
    const attempts = first.assisted ? [first] : [first, clean]
    const retry = finish(transfer.profile, q, attempts)
    assert.equal(retry.level, 1)
    assert.deepEqual(retry.history.at(-1).first, first)
    assert.equal(retry.history.at(-1).attempts, attempts.length)
    assert.equal(select(retry).exercise.skill, q.skill)
  }
})

test('long sessions rotate skills, cap difficulty and label repeated work', () => {
  let p = initial()
  let reviews = 0
  for (let i = 0; i < 220; i++) {
    const guided = select(p)
    assert.equal(guided.exercise.skill, skills[i % skills.length])
    p = finish(guided.profile, guided.exercise, [clean], guided.review)
    const transfer = select(p, guided.exercise)
    assert.notEqual(transfer.exercise.key, guided.exercise.key)
    assert.equal(transfer.review, p.seen.includes(transfer.exercise.key))
    if (transfer.review) reviews++
    p = finish(transfer.profile, transfer.exercise, [clean], transfer.review)
    assert.equal(p.level, Math.min(i+2, 3))
  }
  assert.ok(reviews > 0)
})
