export const topics = ['Algebra', 'Functions', 'Sine', 'Cosine', 'Geometry'] as const
export type Topic = (typeof topics)[number]
export type Lab = Exclude<Topic, 'Algebra'>

type Lesson = {
  title: string
  accent: string
  intro: string
  left: string
  right: string
  variable: string
  min: number
  max: number
  step: number
  start: number
  witness: number
  stops: number[]
  question: string
  choices: string[]
  correct: number
  hints: string[]
  proof: string
  practice: { prompt: string; choices: string[]; answer: number; reason: string }
}
export const labs: Record<Lab, Lesson> = {
  Functions: {
    title: 'What moves when you',
    accent: 'shift x?',
    intro: 'Let f(x) = x². Compare changing the input with changing the output.',
    left: 'f(x + 1)',
    right: 'f(x) + 1',
    variable: 'x',
    min: -3,
    max: 3,
    step: 0.1,
    start: 0,
    witness: 2,
    stops: [-2, 0, 1, 2],
    question: 'Which rule gives f(x + 1) for every x?',
    choices: ['x² + 1', 'x² + 2x + 1', 'x² + 2'],
    correct: 1,
    hints: [
      'This moves the graph up one unit. The input changed before squaring.',
      '',
      'Try x = 0. The input is 1, so its square is 1.',
    ],
    proof:
      'Replace the input with x + 1 before squaring. Multiplying (x + 1)(x + 1) gives x² + 2x + 1. The vertex moves left to (−1, 0).',
    practice: {
      prompt: 'Still using f(x) = x², what is f(3 − 1)?',
      choices: ['8', '4', '10'],
      answer: 1,
      reason: 'First subtract 1 from 3. The new input is 2, and 2² = 4.',
    },
  },
  Sine: {
    title: 'Can you double',
    accent: 'the sine?',
    intro: 'Rotate the radius. Compare doubling the angle with doubling the height.',
    left: 'sin(2θ)',
    right: '2 sin(θ)',
    variable: 'θ',
    min: 0,
    max: 360,
    step: 1,
    start: 0,
    witness: 90,
    stops: [0, 30, 90, 180, 270],
    question: 'What equals sin(2θ) at every angle?',
    choices: ['2 sin(θ)', 'sin²(θ)', '2 sin(θ) cos(θ)'],
    correct: 2,
    hints: [
      'At 90°, doubling the height gives 2. Sine never exceeds 1.',
      'At 90°, squaring the height gives 1. Look at the height at 180°.',
      '',
    ],
    proof:
      'The sine addition rule gives sin(θ + θ) = sin(θ) cos(θ) + cos(θ) sin(θ). The two products are equal, so their sum is 2 sin(θ) cos(θ).',
    practice: {
      prompt: 'If θ = 45°, what is sin(2θ)?',
      choices: ['1', '0', '√2'],
      answer: 0,
      reason: 'The doubled angle is 90°. The point at the top of the unit circle has height 1.',
    },
  },
  Cosine: {
    title: 'What changes when you',
    accent: 'turn back?',
    intro: 'Reflect the angle across the horizontal axis. Watch the horizontal coordinate.',
    left: 'cos(−θ)',
    right: '−cos(θ)',
    variable: 'θ',
    min: 0,
    max: 360,
    step: 1,
    start: 90,
    witness: 60,
    stops: [0, 60, 90, 180, 270],
    question: 'Which expression always equals cos(−θ)?',
    choices: ['cos(θ)', '−cos(θ)', 'sin(θ)'],
    correct: 0,
    hints: [
      '',
      'A reflection across the horizontal axis changes the height. Check the horizontal coordinate at 0°.',
      'At 0° the horizontal coordinate is 1 and the height is 0.',
    ],
    proof:
      'The points at θ and −θ are reflections across the horizontal axis. They have the same x-coordinate, so cos(−θ) = cos(θ). This makes cosine an even function.',
    practice: {
      prompt: 'If cos(120°) = −½, what is cos(−120°)?',
      choices: ['½', '0', '−½'],
      answer: 2,
      reason: 'The reflection keeps the horizontal coordinate, including its negative sign.',
    },
  },
  Geometry: {
    title: 'Which route is',
    accent: 'shorter?',
    intro: 'Move B above the x-axis. Compare the straight line with a walk along the grid.',
    left: 'Distance AB',
    right: '3 + y',
    variable: 'y',
    min: 0,
    max: 5,
    step: 0.1,
    start: 0,
    witness: 4,
    stops: [0, 1, 2, 3, 4, 5],
    question: 'How long is AB from (0, 0) to (3, y)?',
    choices: ['3 + y', '√(9 + y²)', '9 + y²'],
    correct: 1,
    hints: [
      'That counts the two legs of the right triangle. AB runs diagonally.',
      '',
      'That gives the square of the distance. What undoes squaring?',
    ],
    proof:
      'The horizontal and vertical legs meet at a right angle. By Pythagoras, AB² = 3² + y². A length is nonnegative, so AB = √(9 + y²).',
    practice: {
      prompt: 'Now move B to (6, 8). How far is it from the origin?',
      choices: ['14', '100', '10'],
      answer: 2,
      reason: '6² + 8² = 100. The straight-line distance is √100 = 10.',
    },
  },
}

export const radians = (degrees: number) => (degrees * Math.PI) / 180
// Floating point is for the plotted coordinates and readouts only.
export function valuesAt(topic: Lab, t: number, repaired = false): [number, number] {
  switch (topic) {
    case 'Functions':
      return [(t + 1) ** 2, repaired ? t * t + 2 * t + 1 : t * t + 1]
    case 'Geometry':
      return [Math.hypot(3, t), repaired ? Math.sqrt(9 + t * t) : 3 + t]
    case 'Sine':
      return [
        Math.sin(radians(2 * t)),
        2 * Math.sin(radians(t)) * (repaired ? Math.cos(radians(t)) : 1),
      ]
    case 'Cosine':
      return [Math.cos(radians(-t)), (repaired ? 1 : -1) * Math.cos(radians(t))]
  }
}

// Exact equality sets on the offered grid. For sine, 2 sin θ (cos θ − 1) = 0.
// For cosine, 2 cos θ = 0. The other differences vanish only at zero.
export function matches(topic: Lab, t: number) {
  if (topic === 'Sine') return t % 180 === 0
  if (topic === 'Cosine') return t % 180 === 90
  return t === 0
}

export function readings(topic: Lab, t: number, repaired = false) {
  const [a, b] = valuesAt(topic, t, repaired)
  const same = repaired || matches(topic, t)
  const precision = !same && a.toFixed(3) === b.toFixed(3) ? 6 : 3
  const format = (n: number) => String(Number(n.toFixed(precision))).replace('-', '−')
  return { left: format(a), right: format(b), same }
}
