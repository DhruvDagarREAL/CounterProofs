import { InputError, type Tree } from './parser.js'

// Constant term first. Only the zero polynomial ends in a zero.
export type Polynomial = readonly bigint[]
const limit = 1n << 4096n

function trim(p: bigint[]): Polynomial {
  while (p.length > 1 && p.at(-1) === 0n) p.pop()
  return p
}

function bounded(value: bigint, column: number): bigint {
  if (value >= limit || value <= -limit) {
    throw new InputError(
      'unsupported',
      column,
      'Intermediate coefficient exceeds 4096 bits. Try smaller numbers or powers.',
    )
  }
  return value
}

// Subtraction for comparing two finished expressions may need one extra bit.
export function combine(a: Polynomial, b: Polynomial, op: '+' | '-'): Polynomial {
  return trim(
    Array.from(
      { length: Math.max(a.length, b.length) },
      (_, i) => (a[i] ?? 0n) + (op === '+' ? 1n : -1n) * (b[i] ?? 0n),
    ),
  )
}

function multiply(a: Polynomial, b: Polynomial, column: number): Polynomial {
  const degree = a.length + b.length - 2
  if (degree > 4)
    throw new InputError('unsupported', column, 'Keep the degree at most 4 at every step.')
  const result = Array<bigint>(degree + 1).fill(0n)
  for (const [i, left] of a.entries()) {
    for (const [j, right] of b.entries()) {
      // Both operands are bounded before multiplying. Check each accumulated term.
      result[i + j] = bounded(result[i + j]! + left * right, column)
    }
  }
  return trim(result)
}

export function expand(t: Tree): Polynomial {
  switch (t.kind) {
    case 'integer':
      return [t.value]
    case 'variable':
      return [0n, 1n]
    case 'group':
      return expand(t.child)
    case 'sign': {
      const child = expand(t.child)
      return t.sign === '-' ? child.map((v) => -v) : child
    }
    case 'binary': {
      const a = expand(t.left)
      const b = expand(t.right)
      if (t.op === '*') return multiply(a, b, t.column)
      return combine(a, b, t.op).map((v) => bounded(v, t.column))
    }
    case 'power': {
      const base = expand(t.base)
      let result = base
      for (let i = 1; i < t.exponent; i++) result = multiply(result, base, t.column)
      return result
    }
  }
}

export function evaluate(p: Polynomial, x: bigint): bigint {
  return p.reduceRight((value, coefficient) => value * x + coefficient, 0n)
}

// Independent substitution path. No normalization or coefficient arithmetic.
export function evaluateTree(t: Tree, x: bigint): bigint {
  switch (t.kind) {
    case 'integer':
      return t.value
    case 'variable':
      return x
    case 'group':
      return evaluateTree(t.child, x)
    case 'sign': {
      const value = evaluateTree(t.child, x)
      return t.sign === '-' ? -value : value
    }
    case 'power':
      return evaluateTree(t.base, x) ** BigInt(t.exponent)
    case 'binary': {
      const a = evaluateTree(t.left, x)
      const b = evaluateTree(t.right, x)
      return t.op === '*' ? a * b : t.op === '+' ? a + b : a - b
    }
  }
}
