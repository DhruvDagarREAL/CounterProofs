import { useState } from 'react'
import { Investigation } from './Investigation.js'
import { observation, type Attempt } from '../lessons/adaptive.js'
import { ArrowRight, CheckCircle2, Lightbulb } from 'lucide-react'
import { grade, signTrial, signsMatch } from '../lessons/practice.js'

type Sign = '+' | '-'
export function Signs({ next, record }: { next: () => void; record: (attempt: Attempt, slots?: boolean) => void }) {
  const [expansion, setExpansion] = useState('')
  const [result, setResult] = useState<ReturnType<typeof grade>>()
  const [left, setLeft] = useState<Sign | ''>('')
  const [right, setRight] = useState<Sign | ''>('')
  const [correct, setCorrect] = useState<boolean>()
  const [hint, setHint] = useState(false)
  const expanded = result?.status === 'correct'
  return (
    <div className="layout">
      <section className="card task">
        <div className="paper">
          <p>Does this hold for every x?</p>
          <strong>
            x² − 9 <span>=</span> (x − 3)²
          </strong>
        </div>
        {expanded ? (
          <div className="sign-work">
            <h2>
              <CheckCircle2 size={20} />
              Compare the expansions
            </h2>
            <div className="compare">
              <span>
                x² <mark>− 9</mark>
              </span>
              <span>
                x² <em>− 6x</em> <mark>+ 9</mark>
              </span>
            </div>
            <p>
              Both cross products are −3x, so they add to −6x. Multiplying two negatives gives +9.
            </p>
            <h3>Repair the factors</h3>
            <p>Choose the signs that give x² − 9.</p>
            <div className="signs">
              {[left, right].map((sign, i) => (
                <span key={i}>
                  (x{' '}
                  <select
                    aria-label={i ? 'Second sign' : 'First sign'}
                    value={sign}
                    onChange={(e) => {
                      const value = e.target.value as Sign | ''
                      if (i === 0) setLeft(value)
                      else setRight(value)
                      setCorrect(undefined)
                    }}
                  >
                    <option value="">?</option>
                    <option value="+">+</option>
                    <option value="-">−</option>
                  </select>{' '}
                  3)
                </span>
              ))}
            </div>
            <button
              className="primary"
              disabled={!left || !right}
              onClick={() => {
                if (left && right) {
                  const matches = signsMatch(left, right)
                  setCorrect(matches)
                  record(matches ? { status: 'correct', assisted: hint }
                    : { status: 'different', pattern: 'squares', assisted: hint }, true)
                }
              }}
            >
              Check signs
            </button>
            <div aria-live="polite">
              {correct !== undefined && (
                <div className={'patch-result' + (correct ? ' success' : '')}>
                  {correct ? (
                    <>
                      <b>Both factors work together.</b>
                      <p>The opposite signs give 3x − 3x = 0 and 3 × (−3) = −9.</p>
                      <button className="challenge" onClick={next}>
                        Factor a new expression <ArrowRight size={16} />
                      </button>
                    </>
                  ) : (
                    <p>
                      Those signs give {left === '+' ? '+6x' : '−6x'} and +9. Change one sign so the
                      two cross products cancel.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (!expansion.trim()) return
              const checked = grade('(x−3)²', expansion)
              setResult(checked)
              record(observation(checked, hint))
            }}
          >
            <label>
              Expand (x − 3)² and collect like terms
              <input
                aria-label="Squared difference expansion"
                required
                value={expansion}
                onChange={(e) => {
                  setExpansion(e.target.value)
                  setResult(undefined)
                }}
                autoComplete="off"
                spellCheck={false}
                placeholder="Enter your polynomial"
              />
            </label>
            <button className="primary">Check expansion</button>
            <div aria-live="polite">
              {result && (
                <div className="patch-result">
                  <p>{result.message}</p>
                  {!hint && (
                    <button type="button" className="challenge" onClick={() => setHint(true)}>
                      <Lightbulb size={17} />
                      Show hint
                    </button>
                  )}
                </div>
              )}
              {hint && (
                <p className="sign-hint">
                  Multiply (x − 3)(x − 3). What sign comes from (−3) × (−3)?
                </p>
              )}
            </div>
          </form>
        )}
        {result && 'diagnosis' in result && <Investigation data={result.diagnosis} />}
      </section>
      <aside>
        <section className="card record">
          <h2>Same at one value</h2>
          {[3n, 5n].map((x) => {
            const values = signTrial(x)
            return (
              <div key={String(x)} className="sign-trial">
                <b>x = {String(x)}</b>
                <strong>
                  {String(values.left)} {values.left === values.right ? '=' : '≠'}{' '}
                  {String(values.right)}
                </strong>
              </div>
            )
          })}
          <p>One mismatch is enough to disprove the rule. Which terms make it fail?</p>
        </section>
      </aside>
    </div>
  )
}
