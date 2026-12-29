import { useState } from 'react'
import { ArrowRight, Lightbulb } from 'lucide-react'
import { trial, interpret } from '../math/index.js'
import { grade } from '../lessons/practice.js'
import { observation, type Attempt, type Exercise } from '../lessons/adaptive.js'

const names = {
  cross: 'Cross products', sign: 'Signed products', distribution: 'Distribution',
  exponent: 'Powers', squares: 'Difference of squares', factor: 'Linear factors',
  collect: 'Like terms', partial: 'Expansion',
}

function Trials({ q, onInvestigate }: { q: Exercise; onInvestigate?: () => void }) {
  const [prediction, predict] = useState<string>()
  const [x, setX] = useState(0)
  const [pins, setPins] = useState<number[]>([])
  const sample = (n: number) => trial(q.left, q.right, BigInt(n))
  const values = sample(x)
  const broken = pins.some(n => sample(n).left !== sample(n).right)
  const ready = broken && pins.length >= 2
  return (
    <div className="trial-work">
      <h2>At x = 0, will the sides match?</h2>
      {!prediction ? (
        <div className="predict-row">
          {['Match', 'Differ', 'Not sure'].map(choice => (
            <button className="challenge" key={choice} onClick={() => predict(choice)}>{choice}</button>
          ))}
        </div>
      ) : (
        <>
          <p>Your prediction · {prediction}. At zero they {sample(0).left === sample(0).right ? 'match' : 'differ'}.</p>
          <label>
            Test x = {x}
            <input type="range" min="-5" max="5" value={x}
              onChange={e => setX(e.target.valueAsNumber)} />
          </label>
          <div className="compare" aria-live="polite">
            <span>Left · {String(values.left)}</span>
            {values.left === values.right ? '=' : '≠'}
            <span>Right · {String(values.right)}</span>
          </div>
          <button className="challenge" disabled={pins.includes(x)}
            onClick={() => setPins([...pins, x])}>Keep this trial</button>
          <div aria-live="polite">
            {pins.map(n => {
              const { left, right } = sample(n)
              return <p key={n}>x = {n} · {String(left)} {left === right ? '=' : '≠'} {String(right)} · Left − right = {String(left-right)}</p>
            })}
            <p>{broken ? 'One mismatch disproves the identity.' : 'Find a value where the two sides differ.'}
              {pins.length < 2 && ' Keep two different inputs to compare the gaps.'}</p>
          </div>
          {ready && onInvestigate && <button className="primary" onClick={onInvestigate}>Investigate the gap <ArrowRight size={17} /></button>}
        </>
      )}
    </div>
  )
}

function Proof({ q, answer }: { q: Exercise; answer: string }) {
  const coefficients = interpret(answer).coefficients
  return (
    <div className="patch-result success">
      <h2>Verified for every real x</h2>
      <p>{q.target} = {answer}</p>
      <table>
        <caption>Coefficients after expansion</caption>
        <thead><tr><th>Power</th><th>Original</th><th>Repair</th></tr></thead>
        <tbody>{coefficients.map((v,i) => (
          <tr key={i}><th>{['1','x','x²','x³','x⁴'][i]}</th>
            <td>{String(q.left.coefficients[i])}</td><td>{String(v)}</td></tr>
        ))}</tbody>
      </table>
      <p>Every coefficient cancels when we subtract. The difference is zero for every x.</p>
    </div>
  )
}

type Props = {
  q: Exercise
  review: boolean
  targeted: boolean
  onAttempt: (attempt: Attempt, completed?: Attempt[]) => void
  next: () => void
}

export function Adaptive({ q, review, targeted, onAttempt, next }: Props) {
  const [investigated, setInvestigated] = useState(false)
  const clues = q.hints.slice(q.transfer ? 0 : 1)
  const [draft, setDraft] = useState('')
  const [attempts, setAttempts] = useState<Attempt[]>([])
  const [firstAnswer, setFirstAnswer] = useState('')
  const [result, setResult] = useState<ReturnType<typeof grade>>()
  const [hints, setHints] = useState(0)
  const first = attempts[0]
  const solved = result?.status === 'correct'
  const ready = q.transfer || investigated
  const factor = q.form === 'factor'
  const diagnosis = result && 'diagnosis' in result ? result.diagnosis : undefined
  function submit() {
    if (!draft.trim() || solved) return
    const checked = grade(q.target, draft, q.form)
    const attempt = observation(checked, hints > 0)
    const all = [...attempts, attempt]
    if (!first) setFirstAnswer(draft)
    setAttempts(all)
    setResult(checked)
    onAttempt(attempt, checked.status === 'correct' ? all : undefined)
  }
  return (
    <div className="layout adaptive">
      <section className="card task">
        <div className="paper">
          <p>Level {q.level} of 3 · {review ? 'Review' : q.transfer ? 'Transfer' : names[q.skill]}</p>
          <strong>{q.target}{!q.transfer && <> <span>=</span> {q.claim}</>}</strong>
        </div>
        {!q.transfer && <Trials q={q} onInvestigate={investigated ? undefined : () => {
          setInvestigated(true)
          requestAnimationFrame(() => document.getElementById('repair-prompt')?.focus())
        }} />}
        {ready && (
          <form onSubmit={e => { e.preventDefault(); submit() }}>
            {!q.transfer && <p id="repair-prompt" tabIndex={-1} className="prompt">{q.hints[0]} Compare the gaps you kept, then replace the right side.</p>}
            {!solved && (
              <>
                <label>
                  {factor ? 'Write two linear factors' : 'Expand and collect like terms'}
                  <input value={draft} required maxLength={120} autoComplete="off" spellCheck={false}
                    onChange={e => { setDraft(e.target.value); setResult(undefined) }} />
                </label>
                <button className="primary" disabled={!draft.trim()}>Check {q.transfer ? 'transfer' : 'repair'}</button>
              </>
            )}
            <div aria-live="polite">
              {solved ? (
                <>
                  <Proof q={q} answer={draft} />
                  {q.transfer && (
                    <p className="prompt">
                      {first?.status !== 'correct' || first.assisted
                        ? 'You repaired it. This topic will return for another independent try.'
                        : review ? 'Review complete. Your level stays the same.'
                        : q.level < 3 ? 'Correct on your first try without a hint. The next investigation moves up a level.'
                        : 'Correct on your first try without a hint. Continue at level 3.'}
                    </p>
                  )}
                  <button type="button" className="primary" onClick={next}>
                    {q.transfer ? 'Next investigation' : 'Try a transfer problem'} <ArrowRight size={17} />
                  </button>
                </>
              ) : result && (
                <div className="patch-result">
                  <p>{result.message}</p>
                  {diagnosis && <p>{diagnosis.evidence === 'form' ? 'Form check' : 'Possible pattern'} · {diagnosis.title}. {diagnosis.explanation}</p>}
                </div>
              )}
            </div>
          </form>
        )}
      </section>
      <aside>
        <section className="card record">
          <h2>{q.transfer ? 'Transfer attempt' : 'Guided repair'}</h2>
          {first ? (
            <>
              <p className="answer-snapshot">{firstAnswer}</p>
              <p>First answer · {first.status === 'correct' ? 'Correct' : first.status === 'invalid' ? 'Invalid input' : 'Needs work'}</p>
              <p>{first.assisted ? 'Hint used before submission' : 'No hint before submission'}</p>
              <div className="record-stats">Attempts {attempts.length} · Hints {hints}</div>
            </>
          ) : <p>{q.transfer ? 'Use the idea on a different expression. Opening a hint marks the attempt as assisted.'
            : targeted ? 'A recent answer suggested this topic could use another look.' : 'Test two inputs. Compare the gaps before repairing the claim.'}</p>}
        </section>
        {ready && !solved && (
          <section className="card support">
            <h2><Lightbulb size={20} />Need a clue?</h2>
            <div aria-live="polite">{clues.slice(0, hints).map(h => <p key={h}>{h}</p>)}</div>
            {hints < clues.length &&
              <button onClick={() => setHints(hints+1)}>{hints ? 'Next clue' : 'Get a clue'}</button>}
          </section>
        )}
      </aside>
    </div>
  )
}
