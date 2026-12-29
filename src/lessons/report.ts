import { skills, type Attempt, type Profile, type Skill } from './adaptive.js'

export const topics: Record<Skill, string> = {
  cross: 'Cross products', sign: 'Signed products', distribution: 'Distribution',
  exponent: 'Powers', squares: 'Difference of squares', factor: 'Linear factors',
  collect: 'Like terms', partial: 'Expansion',
}

export type Task = 'square' | 'signs' | 'slots' | 'factor' | number
export type Submission = {
  task: Task
  attempt: Attempt
  mode: 'practice' | 'guided' | 'review' | 'transfer'
}

const tally = () => ({ correct: 0, total: 0 })

// Keep first answers separate from retries, even on incomplete exercises.
export function summarize(events: Submission[], profile: Profile) {
  const started = new Set<Task>()
  const solved = new Set<Task>()
  const first = { independent: tally(), assisted: tally(), guided: tally(), review: tally() }
  const submissions = { withHints: tally(), withoutHints: tally() }
  const patterns = skills.map(skill => ({
    skill, occurrences: 0, open: new Set<Task>(), repaired: new Set<Task>(),
  }))
  for (const { task, mode, attempt } of events) {
    const correct = attempt.status === 'correct'
    const group = attempt.assisted ? submissions.withHints : submissions.withoutHints
    group.total++
    if (correct) group.correct++
    if (!started.has(task)) {
      started.add(task)
      const bucket = mode === 'guided' || mode === 'review' ? first[mode]
        : attempt.assisted ? first.assisted : first.independent
      bucket.total++
      if (correct) bucket.correct++
    }
    if (correct) solved.add(task)
    for (const row of patterns) {
      if (attempt.pattern === row.skill) {
        row.occurrences++
        row.open.add(task)
      }
      if (correct && row.open.delete(task)) row.repaired.add(task)
    }
  }
  // Only these aggregates cross the export boundary. No answers, IDs or timestamps.
  return {
    problems: started.size,
    solved: solved.size,
    firstCorrect: Object.values(first).reduce((n, group) => n + group.correct, 0),
    first, submissions,
    patterns: patterns.filter(p => p.occurrences).map(p => ({
      skill: p.skill, occurrences: p.occurrences, repairedProblems: p.repaired.size,
      openProblems: p.open.size,
    })),
    practiceQueue: [...profile.pending],
    adaptive: {
      level: profile.level,
      investigations: profile.history.filter(q => !q.transfer).length,
      transfers: profile.history.filter(q => q.transfer).length,
    },
  }
}

export function recommendation(profile: Profile, round?: { id: number; exercise: { transfer: boolean; skill: Skill } }) {
  if (round && round.id === profile.history.length)
    return { action: 'resume', skill: round.exercise.skill, transfer: round.exercise.transfer } as const
  if (round && !round.exercise.transfer)
    return { action: 'advance', skill: round.exercise.skill, transfer: true } as const
  return { action: 'advance', skill: profile.pending[0] ?? skills[profile.cursor]!, transfer: false } as const
}

export type Summary = ReturnType<typeof summarize>
export type Recommendation = ReturnType<typeof recommendation>
