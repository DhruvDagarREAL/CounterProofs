import { check, interpret, type Expression, type Polynomial, type Result, type Tree } from '../math/index.js'
import { combine, expand } from '../math/polynomial.js'

const guides = {
  cross: {
    title: 'Missing cross terms',
    explanation: 'One or both products between an x term and a constant may be missing.',
    correction: 'Write out both brackets. Mark both products that contain exactly one x and add them.',
    task: 'Expand', targets: ['(3x+2)²', '(x+7)²'],
  },
  distribution: {
    title: 'Incomplete distribution',
    explanation: 'A multiplier may have reached only part of a bracket.',
    correction: 'Draw a line from each outside term to every term in the other bracket. Write one product per line.',
    task: 'Expand', targets: ['4(2x−3)', '3(x+7)'],
  },
  sign: {
    title: 'Sign change',
    explanation: 'A minus sign may have moved or been lost.',
    correction: 'Keep the sign attached to each term. Check which products have an odd number of negative factors.',
    task: 'Expand', targets: ['−3(x−4)', '−2(3x+5)'],
  },
  exponent: {
    title: 'Exponent rules',
    explanation: 'The power may have been applied to the wrong factors or combined using the wrong operation.',
    correction: 'Repeat the entire base as a product. Expand any brackets, then count the x factors in each term.',
    task: 'Simplify', targets: ['(3x)³', '(4x)²'],
  },
  squares: {
    title: 'Difference of squares',
    explanation: 'A square of a binomial may have been confused with a difference of squares.',
    correction: 'Multiply the brackets. Opposite signs cancel the two middle products. Repeating a bracket makes those products add.',
    task: 'Factor', targets: ['x²−49', 'x²−64'],
  },
  factor: {
    title: 'Factor mismatch',
    explanation: 'The proposed factors may match only some coefficients.',
    correction: 'Multiply the leading terms and the constants separately. Then check the sum of the two cross products against the x coefficient.',
    task: 'Factor', targets: ['x²+7x+10', 'x²+8x+15'],
  },
  collect: {
    title: 'Uncollected like terms',
    explanation: 'More than one term has the same power of x.',
    correction: 'Group terms by power. Add their signed coefficients and keep the power unchanged.',
    task: 'Collect', targets: ['3x²+5x−x²+2x', '4x+7−2x+1'],
  },
  partial: {
    title: 'Unfinished expansion',
    explanation: 'Some multiplication or simplification remains.',
    correction: 'Multiply out remaining powers and products, then write one term for each power of x.',
    task: 'Expand', targets: ['(x+2)(x+6)', '(x−4)(x+1)'],
  },
} as const

type Pattern = keyof typeof guides
type Failure = Extract<Result, { status: 'different' }>

function bare(t: Tree): Tree {
  return t.kind === 'group' ? bare(t.child) : t
}

function same(a: Polynomial, b: Polynomial) {
  return a.length === b.length && a.every((v, i) => v === b[i])
}

// Recognize a written square, including repeated brackets.
function square(t: Tree) {
  if (t.kind === 'power' && t.exponent === 2) return expand(t.base)
  if (t.kind === 'binary' && t.op === '*') {
    const a = expand(t.left)
    if (same(a, expand(t.right))) return a
  }
}

function lostDistribution(t: Tree, expected: Polynomial, actual: Polynomial) {
  if (t.kind !== 'binary' || t.op !== '*') return false
  // Reconstruct the gap if one term was left alone or omitted altogether.
  for (const [outside, inside] of [[t.left, t.right], [t.right, t.left]] as const) {
    const sum = bare(inside)
    if (sum.kind !== 'binary' || sum.op === '*') continue
    const multiplier = expand(outside)
    if (multiplier.length > 2 || same(multiplier, [1n]) || same(multiplier, [0n])) continue
    for (const term of [sum.left, sum.right]) {
      const p = expand(term)
      if (p.length > 2) continue
      const sign = term === sum.right && sum.op === '-' ? -1n : 1n
      for (const retained of [0n, 1n]) {
        const a = (multiplier[0]! - retained) * sign
        const b = (multiplier[1] ?? 0n) * sign
        const c = p[0]!, d = p[1] ?? 0n
        if (same(combine(expected, [a*c, a*d + b*c, b*d], '-'), actual)) return true
      }
    }
  }
  return false
}

function wrongPower(t: Tree, expected: Polynomial, actual: Polynomial) {
  if (t.kind === 'power' && t.exponent > 1) {
    const base = expand(t.base)
    if (base.length === 2 && base[0] === 0n) {
      const p = Array<bigint>(t.exponent + 1).fill(0n)
      p[t.exponent] = base[1]!
      if (same(actual, p) || same(actual, [0n, base[1]! * BigInt(t.exponent)])) return true
    }
    // A cube or fourth power with only the endpoint terms retained.
    if (base.length === 2 && base[0] !== 0n && t.exponent > 2)
      return same(actual, expected.map((v, i) => i === 0 || i === t.exponent ? v : 0n))
  }
  if (t.kind === 'binary' && t.op === '*') {
    const a = expand(t.left), b = expand(t.right)
    return purePower(a, a.length - 1) && purePower(b, b.length - 1) &&
      purePower(actual, (a.length - 1) * (b.length - 1))
  }
  return false
}

function purePower(p: Polynomial, degree: number) {
  return degree > 0 && p.length === degree + 1 &&
    p.every((v, i) => v === (i === degree ? 1n : 0n))
}

function infer(left: Expression, right: Expression, factoring: boolean): Pattern | undefined {
  const t = bare(left.tree), u = bare(right.tree)
  const a = left.coefficients, b = right.coefficients
  const base = square(t)
  if (base?.length === 2 && base[0] !== 0n) {
    if (same(b, [-a[0]!, 0n, a[2]!])) return 'squares'
    if (same(b, [a[0]!, 0n, a[2]!]) || same(b, [a[0]!, a[1]! / 2n, a[2]!])) return 'cross'
  }
  if (t.kind === 'binary' && t.op === '*' && a.length === 3 && b.length === 3 &&
      a[0] === b[0] && a[2] === b[2] && a[0] !== 0n) {
    const p = expand(t.left), q = expand(t.right)
    if (p.length === 2 && q.length === 2 &&
        (b[1] === 0n || b[1] === p[0]! * q[1]! || b[1] === p[1]! * q[0]!)) return 'cross'
  }
  const proposed = square(u)
  if (proposed?.length === 2 && proposed[0] !== 0n && same(a, [-b[0]!, 0n, b[2]!]))
    return 'squares'
  if (a.length === 3 && (factoring || !base) &&
      (proposed?.length === 2 || (u.kind === 'binary' && u.op === '*' &&
        expand(u.left).length === 2 && expand(u.right).length === 2))) return 'factor'
  if (a.length === b.length && a.every((v, i) => v === b[i] || -v === b[i])) return 'sign'
  if (wrongPower(t, a, b)) return 'exponent'
  if (lostDistribution(t, a, b)) return 'distribution'
}

function feedback(kind: Pattern, left: Expression, example: Failure, evidence: 'different' | 'form') {
  const guide = guides[kind]
  const [first, other] = guide.targets
  const target = same(interpret(first).coefficients, left.coefficients) ? other : first
  const [a, b] = example.expressions.slice(-2)
  return {
    kind, ...guide, target, evidence,
    pair: [a!, b!] as const,
    witness: example.witness,
  }
}

export function diagnose(result: Failure, factoring = false) {
  const [left, right] = result.expressions.slice(-2)
  const kind = infer(left!, right!, factoring)
  return kind && feedback(kind, left!, result, 'different')
}

export function unfinished(left: Expression, issue: 'collect' | 'partial') {
  const example = check(issue === 'collect' ? '3x+2x=5x²' : '2(x+4)=2x+4')
  if (example.status !== 'different') throw new Error('Expected a false comparison')
  return feedback(issue, left, example, 'form')
}

export type Diagnosis = ReturnType<typeof feedback>
