import { format, InputError, parse, type Tree } from './parser.js'
import { evaluate, evaluateTree, expand, combine, type Polynomial } from './polynomial.js'
export { InputError, type Tree, evaluate, evaluateTree, type Polynomial }
export { readable } from './parser.js'

export function trialInput(raw: string): number | null {
  const input = raw.trim().replace(/^−/, '-')
  if (!/^[+-]?\d+$/.test(input)) return null
  const value = Number(input)
  return Math.abs(value) <= 20 ? value : null
}

export interface Expression {
  source: string
  interpreted: string
  tree: Tree
  coefficients: Polynomial
}

export function interpret(source: string): Expression {
  const tree = parse(source)
  return { source, tree, interpreted: format(tree), coefficients: expand(tree) }
}

export function trial(left: Expression, right: Expression, x: bigint) {
  return { x, left: evaluate(left.coefficients, x), right: evaluate(right.coefficients, x) }
}

type Pair = [number, number]
type Context = { source: string; expressions: Expression[] }
export type Result = Context &
  (
    | { status: 'verified'; difference: Polynomial }
    | { status: 'different'; pair: Pair; difference: Polynomial; witness: ReturnType<typeof trial> }
    | {
        status: 'invalid-input' | 'unsupported'
        pair: Pair | null
        line: number
        column: number
        message: string
      }
  )

function witness(left: Expression, right: Expression, difference: Polynomial) {
  // A nonzero polynomial of degree d cannot vanish at d+1 distinct points.
  for (let x = 0n; x < BigInt(difference.length); x++) {
    const values = trial(left, right, x)
    if (values.left !== values.right) {
      if (
        evaluateTree(left.tree, x) !== values.left ||
        evaluateTree(right.tree, x) !== values.right
      ) {
        throw new Error('Internal error: substitution disagrees with polynomial evaluation.')
      }
      return values
    }
  }
  throw new Error('Internal error: nonzero difference has no witness.')
}

const separator = /\r\n|[\r\n=\u2028\u2029]/
export const hasSteps = (source: string) => separator.test(source)

export function check(source: string): Result {
  const expressions: Expression[] = []
  const context = { source, expressions }
  // A sixth entry is sufficient to reject an oversized chain. Preserve blank lines.
  const lines = source.split(separator, 6)
  for (const [i, line] of lines.entries()) {
    const pair: Pair = i === 0 ? [1, 2] : [i, i + 1]
    if (i === 5) {
      return {
        ...context,
        status: 'unsupported',
        line: 6,
        column: 1,
        pair,
        message: 'Use at most five expressions.',
      }
    }
    let current: Expression
    try {
      current = interpret(line)
    } catch (error) {
      if (!(error instanceof InputError)) throw error
      return {
        ...context,
        status: error.status,
        line: i + 1,
        column: error.column,
        message: error.message,
        pair: lines.length === 1 ? null : pair,
      }
    }
    const previous = expressions.at(-1)
    expressions.push(current)
    if (previous) {
      const difference = combine(previous.coefficients, current.coefficients, '-')
      if (difference.length !== 1 || difference[0] !== 0n) {
        return {
          ...context,
          status: 'different',
          pair,
          difference,
          witness: witness(previous, current, difference),
        }
      }
    }
  }
  if (expressions.length === 1) {
    return {
      ...context,
      status: 'invalid-input',
      pair: null,
      line: 1,
      column: source.length + 1,
      message: 'Add a second expression after = or on the next line.',
    }
  }
  return { ...context, status: 'verified', difference: [0n] }
}
