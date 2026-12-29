import { check, interpret, trial, type Tree } from '../math/index.js'
import { expand } from '../math/polynomial.js'
import { diagnose, unfinished } from './diagnosis.js'

export function squareQuestion(a: number, b: number) {
  const target = '(' + a + 'x+' + b + ')²'
  const claim = a * a + 'x²+' + b * b
  return { target, claim, a, b }
}

function unwrap(t: Tree): Tree {
  return t.kind === 'group' || t.kind === 'sign' ? unwrap(t.child) : t
}

// Inspect the written terms before normalization can erase products or repeated powers.
function power(t: Tree): number | null {
  const node = unwrap(t)
  if (node.kind === 'variable') return 1
  if (node.kind === 'power' && unwrap(node.base).kind === 'variable') return node.exponent
  return null
}
function formIssue(t: Tree, seen = new Set<number>()): 'partial' | 'collect' | undefined {
  if (t.kind === 'group') return formIssue(t.child, seen)
  if (t.kind === 'binary' && t.op !== '*') {
    const a = formIssue(t.left, seen)
    const b = formIssue(t.right, seen)
    return a === 'partial' || b === 'partial' ? 'partial' : a ?? b
  }
  const node = unwrap(t)
  let degree = node.kind === 'integer' ? 0 : power(node)
  if (node.kind === 'binary' && node.op === '*') {
    if (unwrap(node.left).kind === 'integer') degree = power(node.right)
    else if (unwrap(node.right).kind === 'integer') degree = power(node.left)
  }
  if (degree === null) return 'partial'
  if (seen.has(degree)) return 'collect'
  seen.add(degree)
}

export function grade(target: string, answer: string, form: 'expand' | 'factor' = 'expand') {
  if (/[=\n\r]/.test(answer))
    return { status: 'invalid' as const, message: 'Enter one expression without an equals sign.' }
  const result = check(target + '=' + answer)
  if ('message' in result) return { status: 'invalid' as const, message: result.message }
  if (result.status === 'different') {
    const { x, left, right } = result.witness
    return {
      status: 'different' as const,
      diagnosis: diagnose(result, form === 'factor'),
      message: `At x = ${x}, the original gives ${left} and your answer gives ${right}. Try again.`,
    }
  }
  const tree = result.expressions[1]!.tree
  if (form === 'factor') {
    const product = unwrap(tree)
    if (
      product.kind !== 'binary' ||
      product.op !== '*' ||
      expand(product.left).length !== 2 ||
      expand(product.right).length !== 2
    )
      return {
        status: 'equivalent' as const,
        message: 'Equivalent, factor it next. Write a product of two linear factors.',
      }
    return {
      status: 'correct' as const,
      message:
        'Correct factorisation. Multiplying your two linear factors gives the original polynomial.',
    }
  }
  const issue = formIssue(tree)
  if (issue)
    return {
      status: 'equivalent' as const,
      diagnosis: unfinished(result.expressions[0]!, issue),
      message: 'Equivalent, expand it next. Write one term per power of x and collect like terms.',
    }
  return { status: 'correct' as const, message: 'Correct expansion. Every coefficient matches.' }
}

export function signTrial(x: bigint) {
  return trial(interpret('x²−9'), interpret('(x−3)²'), x)
}
export function signsMatch(first: '+' | '-', second: '+' | '-') {
  return check('x²−9=(x' + first + '3)(x' + second + '3)').status === 'verified'
}

export function testClaim(question: ReturnType<typeof squareQuestion>, input: string) {
  if (!input.trim()) return null
  if (!/^[+-]?\d+$/.test(input) || Math.abs(Number(input)) > 20)
    return 'Enter an integer from −20 to 20.'
  return trial(interpret(question.target), interpret(question.claim), BigInt(input))
}
