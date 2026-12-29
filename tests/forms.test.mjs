import test from 'node:test'
import assert from 'node:assert/strict'
import { check, interpret, readable, trialInput } from '../dist/math/index.js'
import { grade, squareQuestion, testClaim } from '../dist/lessons/practice.js'
import { challenge, verifyRepair } from '../dist/lessons/challenge.js'
import { checkRepair, squareLesson } from '../dist/lessons/square.js'

test('a sign inside a power still needs simplifying, even when buried in groups', () => {
  const target = '(2x+3)²'
  for (const term of ['4(-x)^2', '4((−x))²', '(-x)²⋅4', '4(+x)²', '4(-(-x))²', '(−2x)²']) {
    const answer = term + '+12x+9'
    assert.equal(check(target + '=' + answer).status, 'verified')
    const result = grade(target, answer)
    assert.equal(result.status, 'equivalent', answer)
    assert.equal(result.diagnosis.kind, 'partial')
    assert.equal(result.diagnosis.evidence, 'form')
  }
  for (const term of ['4(x)²','4⋅x²','x²×4','(4x²)'])
    assert.equal(grade(target, term + '+12x+9').status, 'correct')
  assert.equal(grade('−x²','−(x²)').status,'correct')
  assert.equal(grade('−x²','(−x)²').status,'different')
})

test('a simplified sum has one nonzero term per degree, except zero itself', () => {
  assert.equal(grade('x-x','0').status,'correct')
  for (const text of ['x+0','x+0x²','x+2−2','−(−x+1)+1','x−(x²−x²)'])
    assert.equal(grade('x', text).status, 'equivalent', text)
  assert.equal(grade('x²-x+2','x²−(x−2)').status,'equivalent')
  assert.equal(grade('x²-x+2','(x²−x)+2').status,'correct')
  assert.equal(grade('x²-x+2','x²−x+1+1').diagnosis.kind,'collect')
})

test('factors must be linear as written, with no hidden cancellations', () => {
  for (const a of ['x+x²−x²−5','2x−x−5','x−2−3','x−5+0x³','x−(2+3)','x−1×5','x−5+0']) {
    const text = '('+a+')(x+5)'
    assert.equal(check('x²−25=' + text).status,'verified')
    assert.equal(grade('x²−25',text,'factor').status,'equivalent',text)
  }
  for (const [target, text] of [
    ['x²−25','(5+x)·(x−5)'], ['x²−25','−(5−x)(x+5)'],
    ['4x²−25','(2x+5)(2x−5)'], ['x²+6x+9','(x+3)²'],
    ['x²','x²'], ['2x²+4x','2x(x+2)'], ['−x²+3x','x(3−x)'],
  ]) assert.equal(grade(target,text,'factor').status,'correct',text)
  assert.equal(grade('x²+6x+9','(x+1+2)²','factor').status,'equivalent')
  assert.equal(grade('x²−25','(x−5)²','factor').status,'different')
})

test('readable classroom notation preserves signs, products and grouped powers', () => {
  for (const [raw, expected] of [
    ['-x^2','−(x²)'], ['(-x)^2','(−x)²'], ['3(x+2)','3 × (x + 2)'],
    ['x--2x','x − (−2 × x)'], ['2*-x²','2 × (−(x²))'], ['(x²)^2','(x²)²'],
    ['2⋅x·x','2 × x × x'], ['(x+1)(x-1)','(x + 1) × (x − 1)'],
  ]) {
    const rendered = readable(interpret(raw).tree)
    assert.equal(rendered,expected)
    assert.equal(check(raw+'='+rendered).status,'verified')
  }
})

test('input errors identify the operation and preserve the failing column', () => {
  for (const [source, column, advice] of [
    ['x2',2,/Insert ×/], ['2 3',3,/Insert ×/], ['x**2',3,/powers/],
    ['()',2,/empty/], ['x−',3,/Finish/], ['²x',1,/base/], ['x^−2',3,/literal/],
    ['x²³',3,/chained/], ['x×÷2',3,/Division/], ['2.5x',2,/decimals/],
  ]) {
    const result = check('x=' + source)
    assert.equal(result.column,column,source)
    assert.match(result.message,advice)
    assert.ok(!('witness' in result))
  }
})

test('Unicode line breaks separate steps and never join single-answer fields', () => {
  const lesson = squareLesson(interpret('(x+3)²'), interpret('x²+9'))
  for (const separator of ['\u2028','\u2029','\n','\r','\r\n','=']) {
    assert.equal(check('x'+separator+'x').status,'verified')
    assert.equal(check('x'+separator+separator+'x').line,2)
    assert.equal(grade('x','x'+separator+'x').status,'invalid')
    assert.equal(checkRepair(lesson,'6x'+separator+'6x').status,'error')
    assert.equal(verifyRepair(challenge(0),'add','4x'+separator+'4x').status,'invalid')
  }
})

test('trial input stays in the integer domain across lessons', () => {
  for (const input of ['  −20 ','-20','−020']) {
    assert.equal(trialInput(input),-20)
    assert.equal(testClaim(squareQuestion(2,3),input).x,-20n)
  }
  for (const input of ['','−','1.0','1e1','21','−21','2 0','∞','1/2'])
    assert.equal(trialInput(input),null)
})

test('alternate multiplication symbols cannot bypass intermediate limits', () => {
  for (const op of ['·','⋅','×','*']) {
    assert.equal(check('x⁴'+op+'x−x⁴'+op+'x=0').status,'unsupported')
    assert.equal(check('1'+op+'('.repeat(9)+'x'+')'.repeat(9)+'=x').status,'unsupported')
    assert.equal(check('x'+op+'1'.padEnd(119)+'=x').status,'unsupported')
    assert.equal(check('((((999⁴)⁴)⁴)⁴)⁴'+op+'0=0').status,'unsupported')
  }
})
