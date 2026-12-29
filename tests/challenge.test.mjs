import test from 'node:test'
import assert from 'node:assert/strict'
import { challenge, setSize, testValue, verifyRepair } from '../dist/lessons/challenge.js'
import { check } from '../dist/math/index.js'

test('all six distinct challenge sets have checked solutions and reachable evidence', () => {
  for (let set = 0; set < 6; set++) {
    const identities = [0, 0, 0]
    for (let position = 0; position < setSize; position++) {
      const q = challenge(set * setSize + position)
      assert.equal(q.level, Math.floor(position / 3))
      assert.equal(check(q.left.source + '=' + q.solution).status, 'verified')
      const samples = Array.from({length:41}, (_,i) => testValue(q,String(i-20)))
      if (q.identity) {
        identities[q.level]++
        assert.ok(samples.every(t => t.left === t.right))
      } else {
        assert.ok(samples.filter(t => t.left !== t.right).length >= 37)
        assert.equal(verifyRepair(q, 'replace', q.solution).status, 'verified')
        const patch = '(' + q.solution + ')-(' + q.right.source + ')'
        assert.equal(verifyRepair(q, 'add', patch).status, 'verified')
        assert.equal(verifyRepair(q, 'add', '0').status, 'different')
      }
    }
    assert.deepEqual(identities, [1,1,1])
  }
})

test('the cubic agrees at four points and fails at the fifth', () => {
  const q = challenge(8)
  for (const x of ['0','1','2','3']) {
    const t = testValue(q, x)
    assert.equal(t.left, t.right)
  }
  assert.deepEqual(testValue(q, '4'), { x:4n, left:256n, right:232n })
  assert.equal(verifyRepair(q, 'add', 'x(x−1)(x−2)(x−3)').status, 'verified')
})

test('multiple witnesses, equivalent expansions and isolated patches work', () => {
  const q = challenge(0)
  for (const x of ['−20','20','+1',' -3 ']) {
    const t = testValue(q, x)
    assert.notEqual(t.left, t.right)
  }
  for (const x of ['','1.5','21','-21','1e1','x']) assert.equal(testValue(q,x), null)
  for (const answer of ['4+4x+x²','x*x+2x+2x+4','(x+2)(x+2)'])
    assert.equal(verifyRepair(q,'replace',answer).status, 'verified')
  for (const patch of ['4x','2x+2x','2(x+x)'])
    assert.equal(verifyRepair(q,'add',patch).status, 'verified')
  assert.equal(verifyRepair(q,'replace','(x+2)^2').status,'copy')
  assert.equal(verifyRepair(q,'add','4').message,'At x = 0, the left gives 4 and your repair gives 8.')
  for (const draft of ['4x=4x','x\n4x','x^5','1/2','','  ','x'.repeat(121)])
    assert.equal(verifyRepair(q,'add',draft).status, 'invalid')
})
