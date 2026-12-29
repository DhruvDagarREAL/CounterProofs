import { check, interpret } from '../math/index.js'
import type { Diagnosis } from './diagnosis.js'
import { grade } from './practice.js'

export type Skill = Diagnosis['kind']
export const skills: Skill[] = [
  'cross', 'distribution', 'sign', 'exponent', 'squares', 'factor', 'collect', 'partial',
]
const prompts: Record<Skill, [string, string]> = {
  cross: ['Which products contain exactly one x?', 'Write two copies of the bracket. Multiply each x term by the other constant.'],
  distribution: ['How many terms need the outside multiplier?', 'Multiply the first term and the signed second term separately.'],
  sign: ['What happens to the signs inside the bracket?', 'A negative times a negative is positive. Check the constant separately.'],
  exponent: ['What is the entire base of the power?', 'Write repeated factors. Count the x factors and multiply the numbers separately.'],
  squares: ['Which products must cancel?', 'Find the square root of each positive magnitude. Use the same two terms with opposite signs.'],
  factor: ['What must the constants multiply to?', 'The leading terms are both x. The two signed constants must add to the middle coefficient.'],
  collect: ['Which terms have the same power?', 'Group the x terms and add their signed coefficients. Keep x to the same power.'],
  partial: ['Which brackets still need multiplying?', 'List the four products, including their signs. Combine the two middle terms.'],
}

function signed(n: number) {
  return n < 0 ? '−' + Math.abs(n) : '+' + n
}
const xTerm = (a: number) => a === 1 ? 'x' : a + 'x'

// The transfer version changes the structure as well as the numbers.
export function generate(skill: Skill, level: number, index: number, transfer: boolean) {
  const a = level + (index % 3)
  const b = 2 + Math.floor(index / 3) + (level - 1) * 2
  const c = b + level
  const k = transfer ? -b : b
  const x = xTerm(a)
  const box = '(' + x + signed(k) + ')'
  const form: 'factor' | 'expand' = skill === 'factor' || skill === 'squares' ? 'factor' : 'expand'
  function expressions(): [string, string, string] {
    switch (skill) {
      case 'cross':
        return [transfer ? box + box : box + '²', xTerm(a*a) + '²+' + b*b,
          xTerm(a*a) + '²' + signed(2*a*k) + 'x+' + b*b]
      case 'distribution':
        return [transfer ? box + '×' + c : c + box, a*c + 'x' + signed(k), a*c + 'x' + signed(c*k)]
      case 'sign':
        return [transfer ? '−' + c + '(' + b + '−' + x + ')' : '−' + c + '(' + x + '−' + b + ')',
          transfer ? '−' + c*b + '−' + c*a + 'x' : '−' + c*a + 'x−' + c*b,
          transfer ? c*a + 'x−' + c*b : '−' + c*a + 'x+' + c*b]
      case 'exponent': {
        const n = level + 1
        const base = 2 + index % 4
        const power = ['','', '²', '³', '⁴'][n]!
        const term = '(' + base + 'x)'
        const product = transfer ? term.repeat(n) : term + power
        const offset = Math.floor(index / 4)
        const tail = offset ? signed(offset) : ''
        return [product + tail, base + 'x' + power + tail, base ** n + 'x' + power + tail]
      }
      case 'squares':
        return [transfer ? '−' + b*b + '+' + xTerm(a*a) + '²' : xTerm(a*a) + '²−' + b*b,
          box + '²', '(' + x + '−' + b + ')(' + x + '+' + b + ')']
      case 'factor':
        return ['x²' + signed(c+k) + 'x' + signed(c*k),
          '(x+' + (c+1) + ')(x' + signed(k) + ')', '(x+' + c + ')(x' + signed(k) + ')']
      case 'collect':
        return [transfer ? c + 'x²+' + b + 'x−' + x : x + '+' + b + 'x+' + c,
          transfer ? c + 'x²+' + (b+a) + 'x' : (a+b) + 'x²+' + c,
          transfer ? c + 'x²' + (b === a ? '' : signed(b-a) + 'x') : (a+b) + 'x+' + c]
      case 'partial':
        return [box + '(x+' + c + ')', x + '²' + signed(k*c),
          x + '²' + signed(a*c+k) + 'x' + signed(k*c)]
    }
  }
  const [target, claim, solution] = expressions()
  const comparison = check(target + '=' + claim)
  if (comparison.status !== 'different' || grade(target, solution, form).status !== 'correct')
    throw new Error('Invalid generated exercise for ' + skill)
  const [left, right] = comparison.expressions
  const coefficients = left!.coefficients
  const hints = [...prompts[skill], form === 'factor'
    ? 'Check your constant product against ' + coefficients[0] + ' and the cross terms against ' + coefficients[1] + 'x.'
    : 'Compare the coefficient of the highest power first. It should be ' + coefficients.at(-1) + '.']
  return { skill, level, transfer, target, claim, solution, hints, left: left!, right: right!,
    key: coefficients.join(','), form }
}

export type Exercise = ReturnType<typeof generate>
type Outcome = ReturnType<typeof grade>['status']
export type Attempt = { status: Outcome; assisted: boolean; pattern?: Skill }

export function observation(result: ReturnType<typeof grade>, assisted: boolean): Attempt {
  return { status: result.status, assisted, pattern: 'diagnosis' in result ? result.diagnosis?.kind : undefined }
}

export type Profile = {
  patterns: Partial<Record<Skill, number>>
  pending: Skill[]
  level: number
  cursor: number
  seen: string[]
  history: { skill: Skill; level: number; transfer: boolean; review: boolean; first: Attempt; attempts: number; helped: boolean }[]
}

export function startProfile(target: string): Profile {
  return { patterns: {}, pending: [], level: 1, cursor: 0,
    seen: [target, '(x−3)²', 'x²−9', 'x²−25'].map(t => interpret(t).coefficients.join(',')), history: [] }
}

export function observe(profile: Profile, attempt: Attempt): Profile {
  const skill = attempt.pattern
  if (!skill) return profile
  return { ...profile, patterns: { ...profile.patterns, [skill]: (profile.patterns[skill] ?? 0) + 1 },
    pending: [skill, ...profile.pending.filter(s => s !== skill)] }
}

// An independent transfer is the only evidence that advances difficulty.
export function finish(profile: Profile, q: Exercise, attempts: Attempt[], review = false): Profile {
  if (attempts.at(-1)?.status !== 'correct') throw new Error('A verified answer is required')
  const first = attempts[0]!
  const helped = attempts.some(a => a.assisted)
  const independent = first.status === 'correct' && !helped
  const history = [...profile.history, { skill: q.skill, level: q.level, transfer: q.transfer,
    review, first, attempts: attempts.length, helped }]
  if (!q.transfer) return { ...profile, history }
  const pending = profile.pending.filter(s => s !== q.skill)
  if (!independent) pending.push(q.skill)
  const change = !independent ? -1 : review ? 0 : 1
  return { ...profile, history, pending,
    level: Math.max(1, Math.min(3, q.level + change)),
    cursor: (skills.indexOf(q.skill) + 1) % skills.length }
}

export function select(profile: Profile, transferFrom?: Exercise) {
  const skill = transferFrom?.skill ?? profile.pending[0] ?? skills[profile.cursor]!
  const level = transferFrom?.level ?? profile.level
  const start = profile.history.length % 24
  let exercise = generate(skill, level, start, Boolean(transferFrom))
  for (let i = 1; i < 24 && profile.seen.includes(exercise.key); i++) {
    const candidate = generate(skill, level, (start+i) % 24, Boolean(transferFrom))
    if (candidate.key !== transferFrom?.key) exercise = candidate
  }
  const review = profile.seen.includes(exercise.key)
  const seen = review ? profile.seen : [...profile.seen, exercise.key]
  return { exercise, review, profile: { ...profile, seen } }
}
