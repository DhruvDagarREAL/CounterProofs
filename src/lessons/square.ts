import { check, evaluate, hasSteps, trial, type Expression, type Tree } from '../math/index.js'

function ungroup(tree: Tree): Tree {
  return tree.kind === 'group' ? ungroup(tree.child) : tree
}

// Require an actual squared sum. An expanded polynomial has no visible factors to link.
export function squareLesson(left: Expression, right: Expression) {
  const power = ungroup(left.tree)
  if (power.kind !== 'power' || power.exponent !== 2) return null
  const base = ungroup(power.base)
  if (base.kind !== 'binary' || base.op !== '+') return null
  const variable = ungroup(base.left)
  const constant = ungroup(base.right)
  if (constant.kind !== 'integer' || constant.value < 1n || constant.value > 6n) return null
  let a = 1
  if (variable.kind !== 'variable') {
    if (
      variable.kind !== 'binary' ||
      variable.op !== '*' ||
      ungroup(variable.right).kind !== 'variable'
    )
      return null
    const coefficient = ungroup(variable.left)
    if (coefficient.kind !== 'integer' || coefficient.value < 1n || coefficient.value > 3n)
      return null
    a = Number(coefficient.value)
  }
  const b = Number(constant.value)
  const c = right.coefficients
  if (c.length !== 3 || c[0] !== BigInt(b * b) || c[1] !== 0n || c[2] !== BigInt(a * a)) return null
  return { a, b, left, right }
}
export type Lesson = NonNullable<ReturnType<typeof squareLesson>>

export function areas({ a, b }: Lesson, x: number) {
  if (!Number.isInteger(x) || x < 0 || x > 10) return null
  const width = a * x
  const side = width + b
  return {
    width,
    side,
    variable: width * width,
    constant: b * b,
    strip: width * b,
    total: side * side,
  }
}

export function patchedTrial(lesson: Lesson, patch: Expression, x: bigint) {
  const original = trial(lesson.left, lesson.right, x)
  const right = original.right + evaluate(patch.coefficients, x)
  return { x, left: original.left, right, residual: original.left - right }
}

// L = R + patch iff patch = L - R. Check the term in isolation so a draft
// cannot add a chain or inherit the precedence or length of the base expression.
export function checkRepair(lesson: Lesson, draft: string) {
  if (hasSteps(draft))
    return {
      status: 'error' as const,
      message: 'Enter just the term to add, without an equals sign.',
    }
  const comparison = check(2 * lesson.a * lesson.b + 'x=' + draft)
  if ('message' in comparison)
    return { status: 'error' as const, message: 'Column ' + comparison.column + ' · ' + comparison.message }
  const patch = comparison.expressions[1]!
  if (comparison.status === 'verified') return { status: 'verified' as const, patch }
  // Prefer a visible pair of strips. Five positive trials cover degree four.
  for (let x = 1n; x <= 5n; x++) {
    const witness = patchedTrial(lesson, patch, x)
    if (witness.residual !== 0n) return { status: 'different' as const, patch, witness }
  }
  throw new Error('No counterexample for a nonzero repair difference.')
}
