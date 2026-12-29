import test from 'node:test'
import assert from 'node:assert/strict'
import { summarize, recommendation } from '../dist/lessons/report.js'
import { startProfile, observe, select, finish } from '../dist/lessons/adaptive.js'

const initial = startProfile('(2x+3)²')
const event = (task, mode, status, pattern, assisted = false) =>
  ({ task, mode, attempt: { status, pattern, assisted } })

test('zero attempts have zero denominators and no patterns', () => {
  const empty = summarize([], initial)
  assert.equal(empty.problems, 0)
  assert.equal(empty.submissions.withHints.total, 0)
  assert.deepEqual(empty.patterns, [])
  assert.deepEqual(empty.practiceQueue, [])
})

test('repairs require a later correct submission to the same problem', () => {
  const events = [
    event('square', 'practice', 'different', 'cross'),
    event('square', 'practice', 'different', 'cross'),
    event(0, 'guided', 'correct'),
    event(1, 'transfer', 'different', 'cross'),
    event('square', 'practice', 'equivalent', 'collect', true),
    event('square', 'practice', 'correct', undefined, true),
    event('square', 'practice', 'correct', undefined, true),
  ]
  const s = summarize(events, initial)
  assert.equal(s.problems, 3)
  assert.equal(s.solved, 2)
  assert.equal(s.firstCorrect, 1)
  assert.deepEqual(s.patterns, [
    { skill: 'cross', occurrences: 3, repairedProblems: 1, openProblems: 1 },
    { skill: 'collect', occurrences: 1, repairedProblems: 1, openProblems: 0 },
  ])
  assert.deepEqual(s.first.independent, { correct: 0, total: 2 })
  assert.deepEqual(s.submissions.withHints, { correct: 2, total: 3 })
})

test('first results are stable across hints, invalid input, guided steps and reviews', () => {
  const events = [
    event(0, 'guided', 'correct'),
    event(1, 'transfer', 'correct', undefined, true),
    event(2, 'review', 'correct'),
    event('signs', 'guided', 'invalid'),
    event('signs', 'guided', 'correct', undefined, true),
    event('slots', 'guided', 'different', 'squares'),
    event('slots', 'guided', 'correct'),
    event('factor', 'practice', 'correct'),
  ]
  const s = summarize(events, initial)
  assert.deepEqual(s.first, {
    independent: { correct: 1, total: 1 }, assisted: { correct: 1, total: 1 },
    guided: { correct: 1, total: 3 }, review: { correct: 1, total: 1 },
  })
  assert.equal(s.solved, 6)
  assert.equal(s.patterns[0].repairedProblems, 1)
})

test('next action follows adaptive selection and never skips in-progress work', () => {
  const profile = observe(initial, {status:'different', assisted:false, pattern:'factor'})
  const round = {id:0, ...select(profile)}
  assert.equal(recommendation(profile).skill, round.exercise.skill)
  assert.equal(recommendation(profile, round).action, 'resume')
  const guided = finish(round.profile, round.exercise, [{status:'correct', assisted:false}])
  assert.deepEqual(recommendation(guided, round), { action:'advance', skill:'factor', transfer:true })
  const transfer = {id:1, ...select(guided, round.exercise)}
  const done = finish(transfer.profile, transfer.exercise, [{status:'correct', assisted:false}])
  assert.equal(recommendation(done, transfer).skill, select(done).exercise.skill)
  assert.deepEqual(summarize([], done).adaptive, { level:2, investigations:1, transfers:1 })
})
