import type { Tree } from '../math/index.js'

function bare(t: Tree): Tree {
  return t.kind === 'group' ? bare(t.child) : t
}

// Signs on a term or a whole product do not change its degree. Inside a
// powered base, however, a sign is still an operation to carry out.
function unsigned(t: Tree): Tree {
  const node = bare(t)
  return node.kind === 'sign' ? unsigned(node.child) : node
}

function variablePower(t: Tree) {
  const node = unsigned(t)
  if (node.kind === 'variable') return 1
  if (node.kind === 'power' && bare(node.base).kind === 'variable') return node.exponent
  return null
}

function degree(node: Tree) {
  if (node.kind === 'integer') return 0
  if (node.kind === 'binary' && node.op === '*') {
    const a = unsigned(node.left)
    const b = unsigned(node.right)
    if (a.kind === 'integer' && a.value !== 0n) return variablePower(b)
    if (b.kind === 'integer' && b.value !== 0n) return variablePower(a)
    return null
  }
  return variablePower(node)
}

type Issue = 'partial' | 'collect'

// Scan the written sum before cancellation. Subtracting a grouped sum still
// requires distributing a minus sign, even when every degree is distinct.
function scan(t: Tree, seen: Set<number>, inSum = false): Issue | undefined {
  const node = bare(t)
  if (node.kind === 'binary' && node.op !== '*') {
    const right = bare(node.right)
    if (node.op === '-' && right.kind === 'binary' && right.op !== '*') return 'partial'
    const a = scan(node.left, seen, true)
    const b = scan(node.right, seen, true)
    return a === 'partial' || b === 'partial' ? 'partial' : a ?? b
  }
  const term = unsigned(node)
  if (inSum && term.kind === 'integer' && term.value === 0n) return 'partial'
  const power = degree(term)
  if (power === null) return 'partial'
  if (seen.has(power)) return 'collect'
  seen.add(power)
}

export function expansionIssue(tree: Tree) {
  return scan(tree, new Set())
}

function linear(t: Tree) {
  const powers = new Set<number>()
  return !scan(unsigned(t), powers) && powers.has(1) && [...powers].every(p => p <= 1)
}

export function factored(tree: Tree) {
  const node = unsigned(tree)
  if (node.kind === 'power') return node.exponent === 2 && linear(node.base)
  return node.kind === 'binary' && node.op === '*' && linear(node.left) && linear(node.right)
}
