export class InputError extends Error {
  constructor(
    readonly status: 'invalid-input' | 'unsupported',
    readonly column: number,
    message: string,
  ) {
    super(message)
  }
}

export type Tree = { column: number } & (
  | { kind: 'integer'; value: bigint }
  | { kind: 'variable' }
  | { kind: 'group'; child: Tree }
  | { kind: 'sign'; sign: '+' | '-'; child: Tree }
  | { kind: 'power'; base: Tree; exponent: number }
  | { kind: 'binary'; op: '+' | '-' | '*'; left: Tree; right: Tree; implicit: boolean }
)

type Token = { kind: string; text: string; column: number }
const superscripts = '⁰¹²³⁴⁵⁶⁷⁸⁹'

function tokenize(source: string): Token[] {
  if (source.length > 120)
    throw new InputError('unsupported', 121, 'Use at most 120 characters per expression.')
  const tokens: Token[] = []
  for (let i = 0; i < source.length;) {
    const column = i + 1
    const c = source[i++]!
    if (/[\r\n\u2028\u2029]/.test(c))
      throw new InputError('invalid-input', column, 'Enter one expression per line in Check steps.')
    if (/\s/.test(c)) continue
    if (/\d/.test(c)) {
      while (i < source.length && /\d/.test(source[i]!)) i++
      const text = source.slice(column - 1, i)
      if (Number(text) > 999)
        throw new InputError(
          'unsupported',
          column,
          'Use integers from 0 to 999 with a separate sign.',
        )
      tokens.push({ kind: 'number', text, column })
    } else if (superscripts.includes(c)) {
      tokens.push({ kind: 'sup', text: String(superscripts.indexOf(c)), column })
    } else if ('x()+-*^×−·⋅'.includes(c)) {
      tokens.push({ kind: '×·⋅'.includes(c) ? '*' : c === '−' ? '-' : c, text: c, column })
    } else {
      const message = '/÷'.includes(c)
        ? 'Division is outside this polynomial checker. Use integer coefficients and products.'
        : c === '.'
          ? 'Use integer coefficients without decimals.'
          : c === '√'
            ? 'Radicals are unsupported.'
            : 'Use only x, integers, parentheses and polynomial operations. Functions and other letters are unsupported.'
      throw new InputError('unsupported', column, message)
    }
  }
  tokens.push({ kind: 'end', text: '', column: source.length + 1 })
  return tokens
}

export function parse(source: string): Tree {
  const tokens = tokenize(source)
  let index = 0
  let depth = 0
  const peek = () => tokens[index]!
  const take = () => tokens[index++]!
  function fail(message: string, status: InputError['status'] = 'invalid-input'): never {
    throw new InputError(status, peek().column, message)
  }

  function atom(): Tree {
    const { kind, column, text } = peek()
    if (kind === 'number') {
      take()
      return { kind: 'integer', value: BigInt(text), column }
    }
    if (kind === 'x') {
      take()
      return { kind: 'variable', column }
    }
    if (kind === '(') {
      if (++depth > 8) fail('Use at most 8 nested parentheses.', 'unsupported')
      take()
      if (peek().kind === ')') fail('Write a term inside the empty parentheses.')
      const child = sum()
      if (peek().kind !== ')') fail('Close the open parenthesis.')
      take()
      depth--
      return { kind: 'group', child, column }
    }
    if (kind === 'end') fail('Finish the expression with an integer, x or a bracketed term.')
    if (kind === '*' && tokens[index - 1]?.kind === '*')
      fail('Use ^ for powers, as in x^2, or a single × for multiplication.')
    if (kind === 'sup' || kind === '^') fail('Write the base before the exponent, as in x².')
    fail('Expected an integer, x or an opening parenthesis.')
  }

  function power(): Tree {
    const base = atom()
    if (!['^', 'sup'].includes(peek().kind)) return base
    const { column, kind } = peek()
    if (kind === '^') {
      take()
      if (peek().kind === 'end') fail('Enter an exponent after ^.')
      if (peek().kind !== 'number')
        fail('Use a literal exponent from 1 to 4. Write x^2 or x².', 'unsupported')
    }
    const exponent = Number(take().text)
    if (exponent < 1 || exponent > 4)
      throw new InputError('unsupported', column, 'Powers must be 1 through 4.')
    if (['^', 'sup'].includes(peek().kind))
      fail('Use parentheses instead of chained powers.', 'unsupported')
    return { kind: 'power', base, exponent, column }
  }

  function signed(): Tree {
    const sign = peek().kind
    if (sign !== '+' && sign !== '-') return power()
    const { column } = take()
    return { kind: 'sign', sign, child: signed(), column }
  }

  function product(): Tree {
    let left = signed()
    while (true) {
      const { kind, column } = peek()
      if (kind === 'number')
        fail('Insert × before this number for multiplication or ^ for a power.')
      const implicit = kind !== '*'
      if (implicit && kind !== '(' && kind !== 'x') return left
      if (!implicit) take()
      left = { kind: 'binary', op: '*', left, right: signed(), implicit, column }
    }
  }

  function sum(): Tree {
    let left = product()
    while (true) {
      const { kind: op, column } = peek()
      if (op !== '+' && op !== '-') return left
      take()
      left = { kind: 'binary', op, left, right: product(), implicit: false, column }
    }
  }

  if (peek().kind === 'end') fail('Enter an expression on this line.')
  const tree = sum()
  if (peek().kind !== 'end') fail('Remove the extra closing parenthesis.')
  return tree
}

// Preserve written groups, expose implicit products and distinguish −x² from (−x)².
// Keep the fully parenthesized structural representation below for comparisons.
export function readable(tree: Tree): string {
  switch (tree.kind) {
    case 'integer': return String(tree.value)
    case 'variable': return 'x'
    case 'group': return '(' + readable(tree.child) + ')'
    case 'sign': {
      const child = readable(tree.child)
      const wrap = tree.child.kind === 'power' || tree.child.kind === 'sign'
      return (tree.sign === '-' ? '−' : '+') + (wrap ? '(' + child + ')' : child)
    }
    case 'power': return readable(tree.base) + superscripts[tree.exponent]
    case 'binary': {
      const op = tree.op === '*' ? '×' : tree.op === '-' ? '−' : '+'
      const right = readable(tree.right)
      return readable(tree.left) + ' ' + op + ' ' + (/^[−+]/.test(right) ? '(' + right + ')' : right)
    }
  }
}

export function format(tree: Tree): string {
  switch (tree.kind) {
    case 'variable':
      return 'x'
    case 'integer':
      return String(tree.value)
    case 'group': {
      const child = format(tree.child)
      return tree.child.kind === 'binary' || tree.child.kind === 'power' ? child : '(' + child + ')'
    }
    case 'sign':
      return tree.sign + format(tree.child)
    case 'power':
      return '(' + format(tree.base) + ' ^ ' + tree.exponent + ')'
    case 'binary':
      return '(' + format(tree.left) + ' ' + tree.op + ' ' + format(tree.right) + ')'
  }
}
