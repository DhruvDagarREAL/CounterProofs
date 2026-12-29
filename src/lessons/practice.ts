import { check, hasSteps, interpret, trial, trialInput } from '../math/index.js'
import { expansionIssue, factored } from './forms.js'
import { diagnose, unfinished } from './diagnosis.js'

export function squareQuestion(a: number, b: number) {
  const target = '(' + a + 'x+' + b + ')²'
  const claim = a * a + 'x²+' + b * b
  return { target, claim, a, b }
}

export function grade(target: string, answer: string, form: 'expand' | 'factor' = 'expand') {
  if (hasSteps(answer) || hasSteps(target))
    return { status: 'invalid' as const, message: 'Enter one expression without an equals sign.' }
  const result = check(target + '=' + answer)
  if ('message' in result) return { status: 'invalid' as const, message: 'Column ' + result.column + ' · ' + result.message }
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
    if (!factored(tree))
      return {
        status: 'equivalent' as const,
        message: 'Equivalent, factor it next. Write two simplified linear factors. Keep one x term and at most one constant in each.',
      }
    return {
      status: 'correct' as const,
      message:
        'Correct factorisation. Multiplying your two linear factors gives the original polynomial.',
    }
  }
  const issue = expansionIssue(tree)
  if (issue)
    return {
      status: 'equivalent' as const,
      diagnosis: unfinished(result.expressions[0]!, issue),
      message: issue === 'collect'
        ? 'Equivalent, expand it next. Add the signed coefficients of like terms. Keep one term per power of x.'
        : 'Equivalent, expand it next. Simplify products, signs and powers, then remove zero terms. Write powers of x with no sign inside the base.',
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
  const x = trialInput(input)
  if (x === null) return 'Enter an integer from −20 to 20.'
  return trial(interpret(question.target), interpret(question.claim), BigInt(x))
}
