import test from 'node:test'
import assert from 'node:assert/strict'
import { check, interpret, evaluateTree, evaluate, trial } from '../dist/math/index.js'

const fixtures = [
  [
    '01',
    '(x+3)^2=x^2+9',
    [0, 6],
    [
      [0, 9, 9],
      [2, 25, 13],
    ],
  ],
  [
    '02',
    '(x+3)^2=x^2+9+12',
    [-12, 6],
    [
      [2, 25, 25],
      [1, 16, 22],
    ],
  ],
  ['03', '(x+3)^2=x^2+3x+3x+9', [0]],
  ['04', '(2x+3)^2=4x^2+9', [0, 12], [[2, 49, 25]]],
  ['05', '(2x+3)^2=9+12x+4x^2', [0]],
  [
    '06',
    'x²-9=(x-3)^2',
    [-18, 6],
    [
      [3, 0, 0],
      [5, 16, 4],
    ],
  ],
  ['07', 'x²-9=(x-3)(x+3)=(x+3)(x-3)', [0]],
  ['08', '-x^2=(-x)^2', [0, 0, -2], [[2, -4, 4]]],
  [
    '09',
    '(x+2)^2=2x^2+x+6',
    [-2, 3, -1],
    [
      [1, 9, 9],
      [2, 16, 16],
      [3, 25, 27],
    ],
  ],
  ['10', 'x(x-1)(x-2)(x-3)=0', [0, -6, 11, -6, 1], [[4, 24, 0]]],
  ['12a', 'x-x=0', [0]],
  ['12b', '3=4', [-1]],
  ['15', '(x+3)^2=x²+9', [0, 6], [[-2, 1, 13]]],
  ['16', '(x+5)^2=x²+25', [0, 10], [[2, 49, 29]]],
  ['17', 'x^3+x=x^3', [0, 1]],
]

function verifyWitness(result) {
  const { witness: w, expressions: list } = result
  assert.notEqual(w.left, w.right)
  assert.equal(evaluateTree(list.at(-2).tree, w.x), w.left)
  assert.equal(evaluateTree(list.at(-1).tree, w.x), w.right)
  assert.ok(w.x >= 0n && w.x < BigInt(result.difference.length))
  for (let x = 0n; x < w.x; x++) {
    assert.equal(evaluateTree(list.at(-2).tree, x), evaluateTree(list.at(-1).tree, x))
  }
}

for (const [id, source, difference, values = []] of fixtures) {
  test(id + ' ' + source, () => {
    const result = check(source)
    assert.equal(result.status, difference.some(Boolean) ? 'different' : 'verified')
    assert.deepEqual(result.difference, difference.map(BigInt))
    if (result.status === 'different') verifyWitness(result)
    for (const [x, left, right] of values) {
      assert.deepEqual(trial(...result.expressions.slice(0, 2), BigInt(x)), {
        x: BigInt(x),
        left: BigInt(left),
        right: BigInt(right),
      })
    }
  })
}

test('11 first broken transition, including mixed separators', () => {
  const result = check('(x+3)^2 = (x+3)(x+3)\r\nx^2+9 = 9+x^2')
  assert.equal(result.status, 'different')
  assert.deepEqual(result.pair, [2, 3])
  verifyWitness(result)
  assert.equal(check('x=2=y').status, 'different')
  assert.deepEqual(check('x=x\n\nx').pair, [2, 3])
  assert.equal(check('x=x=y=0').line, 3)
  assert.deepEqual(check('=x').pair, [1, 2])
})

for (const [status, inputs] of [
  [
    'unsupported',
    [
      'x/x',
      'sqrt(x)',
      '√x',
      'x^0',
      'x^5',
      'xy',
      '0.5x',
      'x^-2',
      'x^x',
      'x^2^3',
      'x²²',
      'x^2²',
      'x²^2',
      'x^(2)',
      '1000',
      'x^4*x',
      'x^4*x-x^4*x',
      '(x²)^3',
      '('.repeat(9) + 'x' + ')'.repeat(9),
      '1'.repeat(121),
      '((((999^4)^4)^4)^4)^4',
    ],
  ],
  [
    'invalid-input',
    ['', ' ', '(x', 'x)', 'x++', '2 3', 'x+', '2*', '()', 'x^', '*2', 'x2', '(x)2', 'x²2'],
  ],
]) {
  test((status === 'unsupported' ? '13 ' : '14 ') + status, () => {
    for (const input of inputs) {
      const r = check('x=' + input)
      assert.equal(r.status, status, input)
      assert.equal(r.line, 2)
      assert.ok(r.message.length && r.column >= 1)
      assert.equal(r.source, 'x=' + input)
      assert.ok(!('witness' in r))
    }
  })
}

test('limits, classroom notation and exact large constants', () => {
  assert.equal(check('x=x=x=x=x').status, 'verified')
  assert.equal(check('x=x=x=x=x=x').status, 'unsupported')
  assert.equal(check('x').status, 'invalid-input')
  assert.equal(check('('.repeat(8) + 'x' + ')'.repeat(8) + '=x').status, 'verified')
  assert.equal(check('x'.padEnd(120) + '=x').status, 'verified')
  assert.equal(check('2(x+1)=2×x+2=2*x+2').status, 'verified')
  assert.equal(check('−x²=-(x^2)').status, 'verified')
  assert.equal(check('x¹×x³=x⁴=(x²)²').status, 'verified')
  assert.equal(check('x^4-x^4=0').status, 'verified')
  assert.deepEqual(interpret('((999^4)^4)^4').coefficients, [999n ** 64n])
  assert.deepEqual(interpret('(x+3)²').coefficients, [9n, 6n, 1n])
  assert.equal(interpret('-x²').interpreted, '-(x ^ 2)')
  assert.equal(interpret('2x').interpreted, '(2 * x)')
  assert.equal(check('(x+3)²=x²+9+2(3x)').status, 'verified')
})

test('198 square decompositions', () => {
  for (let a = 1; a <= 3; a++)
    for (let b = 1; b <= 6; b++) {
      const square = interpret('(' + a + 'x+' + b + ')²')
      for (let x = 0; x <= 10; x++) {
        const side = a * x
        const area = BigInt(side * side + side * b + b * side + b * b)
        assert.equal(evaluate(square.coefficients, BigInt(x)), area)
        assert.equal(evaluateTree(square.tree, BigInt(x)), area)
      }
    }
})

test('250 seeded expressions, independent evaluation and witness replay', () => {
  for (let seed = 1; seed <= 250; seed++) {
    let state = seed
    const pick = (n) => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) >>> 8) % n
    const linear = () => '(' + (pick(8) + 1) + 'x' + (pick(2) ? '+' : '-') + pick(20) + ')'
    const source =
      (pick(2) ? '-' : '+') +
      linear() +
      '^' +
      (pick(3) + 1) +
      '*' +
      linear() +
      (pick(2) ? '+' : '-') +
      linear() +
      '^' +
      (pick(4) + 1)
    const label = 'seed ' + seed + ' ' + source
    const result = check(source + '=x')
    assert.ok(['different', 'verified'].includes(result.status), label)
    const p = result.expressions[0]
    for (let x = -20n; x <= 20n; x++) {
      assert.equal(evaluateTree(p.tree, x), evaluate(p.coefficients, x), label)
    }
    if (result.status === 'different') {
      try {
        verifyWitness(result)
      } catch (error) {
        throw new Error(label, { cause: error })
      }
    }
  }
})

test('coefficient magnitude at 4096 bits and beyond', () => {
  // 8^(1 + 4 + ... + 1024) = 2^4095
  let term = '8'
  const factors = [term]
  for (let i = 0; i < 5; i++) {
    term = '(' + term + ')^4'
    factors.push(term)
  }
  const maxPower = factors.join('*')
  assert.deepEqual(interpret(maxPower).coefficients, [1n << 4095n])
  assert.equal(check(maxPower + '*2=0').status, 'unsupported')
  assert.equal(check(maxPower + '*8=0').status, 'unsupported')
  const opposite = check(maxPower + '=-' + maxPower)
  assert.deepEqual(opposite.difference, [1n << 4096n])
  verifyWitness(opposite)
})

test('first failure takes priority over a later sixth line', () => {
  assert.equal(check('x=1=x=x=x=x').status, 'different')
  assert.equal(check('x=x==x=x=x').line, 3)
  assert.equal(check('x=x=x=x=x=x=x').line, 6)
})

test('interpretation, syntax preservation and sign precedence', () => {
  assert.equal(interpret('(x+3)²').interpreted, '((x + 3) ^ 2)')
  assert.equal(interpret('(-x)²').interpreted, '((-x) ^ 2)')
  assert.equal(interpret('3x').tree.implicit, true)
  assert.equal(interpret('3*x').tree.implicit, false)
  assert.equal(interpret('(x)').tree.kind, 'group')
  assert.equal(check('2*-x²=-(2x²)').status, 'verified')
  assert.deepEqual(interpret('(x-x)*x^4').coefficients, [0n])
  for (const s of [
    'x^6',
    'x⁰',
    'x⁵',
    '1001',
    'x^4*x²',
    '('.repeat(10) + '1' + ')'.repeat(10),
    'x'.padEnd(123),
  ]) {
    assert.equal(check(s + '=0').status, 'unsupported', s)
  }
})
