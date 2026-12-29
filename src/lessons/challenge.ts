import { check, evaluateTree, trial, type Expression } from '../math/index.js'

export const setSize = 9
export const levels = ['Basic identities', 'Products and signs', 'Higher powers']

// Each template provides a valid rewrite and a plausible alternative.
// Changing sets varies both the coefficients and the positions of true claims.
export function challenge(index: number) {
  const position = index % setSize
  const set = Math.floor(index / setSize)
  const n = 2 + set % 6
  const m = n + 1
  const d = 1 + set % 3
  const templates = [
    ['(x+' + n + ')²', 'x²+' + 2*n + 'x+' + n*n, 'x²+' + n*n,
      'The two cross products each contribute ' + n + 'x. Together they make ' + 2*n + 'x.'],
    [m + '(x−' + n + ')', m + 'x−' + m*n, m + 'x−' + n,
      'Distribute ' + m + ' to both terms. The constant becomes −' + m*n + '.'],
    ['−(x−' + m + ')', '−x+' + m, '−x−' + m,
      'The outside minus reverses both signs, so the constant becomes positive.'],
    ['x²−' + m*m, '(x−' + m + ')(x+' + m + ')', '(x−' + m + ')²',
      'Opposite signs cancel the cross products and give a negative constant.'],
    ['(x+' + n + ')(x−' + m + ')', 'x²−x−' + n*m, 'x²−' + n*m,
      'The middle terms are ' + n + 'x and −' + m + 'x. Their sum is −x.'],
    ['(' + n + 'x−1)²', n*n + 'x²−' + 2*n + 'x+1', n*n + 'x²+' + 2*n + 'x+1',
      'Each cross product is −' + n + 'x, while the two negative constants multiply to +1.'],
    ['(x+' + n + ')³', 'x³+' + 3*n + 'x²+' + 3*n*n + 'x+' + n**3, 'x³+' + n**3,
      'Multiplying three brackets gives three ways to choose one constant and three ways to choose two. Both middle terms matter.'],
    ['(x²+' + n + ')(x²−' + n + ')', 'x⁴−' + n*n, 'x⁴−' + n,
      'Treat x² as one quantity. The cross products cancel and the constants multiply to −' + n*n + '.'],
    ['x⁴', '(x²)²', 6*d + 'x³−' + 11*d*d + 'x²+' + 6*d**3 + 'x',
      'The fourth power has coefficient 1 on x⁴. No cubic can match it everywhere. The gap from this cubic factors as x(x−' + d + ')(x−' + 2*d + ')(x−' + 3*d + ').'],
  ] as const
  const [target, solution, trap, reason] = templates[position]!
  const level = Math.floor(position / 3)
  const identity = (position + set + (level % 2)) % 3 === 1
  const good = check(target + '=' + solution)
  const bad = check(target + '=' + trap)
  if (good.status !== 'verified' || bad.status !== 'different')
    throw new Error('Invalid challenge template')
  const pair = identity ? good.expressions : bad.expressions
  return {
    position, level, identity, solution, left: pair[0]!, right: pair[1]!,
    reason: identity && position === 8 ? 'Squaring x² gives x² × x². The exponents add to four.' : reason,
  }
}

export type Challenge = ReturnType<typeof challenge>

export function testValue(q: Challenge, raw: string) {
  const input = raw.trim().replace(/^−/, '-')
  if (!/^[+-]?\d{1,2}$/.test(input) || Math.abs(Number(input)) > 20) return null
  const x = BigInt(input)
  const sample = trial(q.left, q.right, x)
  if (sample.left !== evaluateTree(q.left.tree, x) || sample.right !== evaluateTree(q.right.tree, x))
    throw new Error('Trial disagrees with direct substitution')
  return sample
}

export type RepairMode = 'replace' | 'add'

export function verifyRepair(q: Challenge, mode: RepairMode, answer: string) {
  if (!answer.trim() || /[=\r\n]/.test(answer))
    return { status: 'invalid' as const, message: 'Enter one expression without an equals sign.' }
  // Check a patch in isolation against the exact gap. Preserve the parser bounds on the draft.
  const expected = mode === 'add' ? '(' + q.left.source + ')−(' + q.right.source + ')' : q.left.source
  const result = check(expected + '=' + answer)
  if ('message' in result) return { status: 'invalid' as const, message: result.message }
  const expression: Expression = result.expressions[1]!
  if (result.status === 'different') {
    const { x, left, right } = result.witness
    const offset = mode === 'add' ? evaluateTree(q.right.tree, x) : 0n
    return { status: 'different' as const,
      message: 'At x = ' + x + ', the left gives ' + (left + offset) + ' and your repair gives ' + (right + offset) + '.' }
  }
  if (mode === 'replace' && expression.interpreted === q.left.interpreted)
    return { status: 'copy' as const, message: 'That matches the left side exactly. Show a different form or add a correction term.' }
  return { status: 'verified' as const, expression }
}
