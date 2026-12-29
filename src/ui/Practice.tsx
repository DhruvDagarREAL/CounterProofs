import { useRef, useState } from 'react'
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Lightbulb,
  PencilLine,
  Send,
  History,
} from 'lucide-react'
import { grade, testClaim, type squareQuestion } from '../lessons/practice.js'
import { Signs } from './Signs.js'
import { Investigation } from './Investigation.js'
import mascot from './mascot.svg'

type Question = ReturnType<typeof squareQuestion>
type Attempt = {
  answer: string
  grade: ReturnType<typeof grade>
  assisted: boolean
  example: Exclude<ReturnType<typeof testClaim>, string>
  explained: boolean
}
const resultLabels = {
  correct: 'Correct form',
  equivalent: 'Equivalent · check form',
  different: 'Different values',
  invalid: 'Input needs attention',
}

function RecordCard({
  first,
  count,
  hinted,
  modeled,
  factor,
}: {
  first: Attempt | undefined
  count: number
  hinted: boolean
  modeled: boolean
  factor: boolean
}) {
  return (
    <section className="card record">
      <h2>
        <History size={21} />
        First attempt
      </h2>
      {first ? (
        <>
          <p className="answer-snapshot">{first.answer || 'Input could not be read'}</p>
          <b>{resultLabels[first.grade.status]}</b>
          <p>{first.assisted ? 'Assisted' : 'Without hints'}</p>
          {!factor && (
            <p>
              {first.example
                ? 'x = ' +
                  String(first.example.x) +
                  (first.example.left === first.example.right
                    ? ' · Test matched'
                    : ' · Counterexample found')
                : 'No test submitted'}
            </p>
          )}
          <p>{first.explained ? 'Explanation written · ungraded' : 'No written explanation'}</p>
        </>
      ) : (
        <p>Submit once without hints. You can retry without replacing your first answer.</p>
      )}
      <div className="record-stats">
        <span>
          Attempts <b>{count}</b>
        </span>
        <span>
          Hint <b>{hinted ? 'Used' : 'Unused'}</b>
        </span>
        {modeled && <span>Model viewed</span>}
      </div>
    </section>
  )
}

export function Practice({ question }: { question: Question }) {
  const [stage, setStage] = useState<'square' | 'signs' | 'factor'>('square')
  const [factorStarted, setFactorStarted] = useState(false)
  function next(value: typeof stage) {
    if (value === 'factor') setFactorStarted(true)
    setStage(value)
    window.scrollTo(0, 0)
    requestAnimationFrame(() =>
      document.getElementById('practice-title')?.focus({ preventScroll: true }),
    )
  }
  return (
    <>
      <div className="intro">
        <div>
          <h1 id="practice-title" tabIndex={-1}>
            {stage === 'signs' ? (
              <>
                Which <span>signs fit?</span>
              </>
            ) : (
              <>
                Try it <span>on your own</span>
              </>
            )}
          </h1>
          <p>
            {stage === 'square'
              ? 'Test a new claim and expand the square without the diagram.'
              : stage === 'signs'
                ? 'Compare a difference of squares with a squared difference.'
                : 'Factor a new expression without the sign slots.'}
          </p>
        </div>
        <img src={mascot} alt="" />
      </div>
      <div hidden={stage !== 'square'}>
        <QuestionTask question={question} factor={false} next={() => next('signs')} />
      </div>
      {stage === 'signs' && <Signs next={() => next('factor')} />}
      {factorStarted && (
        <div hidden={stage !== 'factor'}>
          <QuestionTask question={question} factor next={() => next('square')} />
        </div>
      )}
      {stage === 'signs' && (
        <button className="hint" onClick={() => next('square')}>
          Return to squared sum
        </button>
      )}
    </>
  )
}

function QuestionTask({
  question,
  factor,
  next,
}: {
  question: Question
  factor: boolean
  next: () => void
}) {
  const { target, claim, a, b } = question
  const [draft, setDraft] = useState('')
  const [x, setX] = useState('')
  const [why, setWhy] = useState('')
  const [first, setFirst] = useState<Attempt>()
  const [last, setLast] = useState<Attempt>()
  const [count, setCount] = useState(0)
  const [hinted, setHinted] = useState(false)
  const [modeled, setModeled] = useState(false)
  const [error, setError] = useState('')
  const feedback = useRef<HTMLDivElement>(null)
  function submit() {
    requestAnimationFrame(() => feedback.current?.scrollIntoView({ block: 'nearest' }))
    const example = testClaim(question, x)
    if (typeof example === 'string') {
      setError(example)
      return
    }
    if (!draft.trim()) {
      setError(factor ? 'Enter your factors to check.' : 'Enter an expansion to check.')
      return
    }
    const result = factor ? grade('x²−25', draft, 'factor') : grade(target, draft)
    const entry = {
      answer: result.status === 'invalid' ? '' : draft,
      grade: result,
      assisted: hinted || modeled,
      example,
      explained: Boolean(why.trim()),
    }
    setFirst(first ?? entry)
    setLast(entry)
    setCount(count + 1)
    setError('')
  }
  const success = last?.grade.status === 'correct'
  return (
    <>
      <div className="layout">
        <section className="card task">
          <div className="paper">
            {factor ? (
              <>
                <p>Write as a product of two linear factors</p>
                <strong>x² − 25</strong>
              </>
            ) : (
              <>
                <p>Does this hold for every x?</p>
                <strong>
                  {target} <span>=</span> {claim}
                </strong>
              </>
            )}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              submit()
            }}
            onChange={(event) => {
              if (event.target instanceof HTMLInputElement) {
                setLast(undefined)
                setError('')
              }
            }}
          >
            {!factor && (
              <label className="test-value">
                Find an x that breaks the claim <small>Optional</small>
                <input
                  aria-label="Counterexample x"
                  placeholder="−20 to 20"
                  value={x}
                  onChange={(e) => setX(e.target.value)}
                />
              </label>
            )}
            <label>
              {factor ? 'Factor x² − 25' : 'Expand ' + target + ' and collect like terms'}
              <input
                aria-label={factor ? 'Your factors' : 'Your expansion'}
                spellCheck={false}
                placeholder={factor ? 'Enter both factors' : 'Enter your polynomial'}
                value={draft}
                autoComplete="off"
                onChange={(e) => setDraft(e.target.value)}
              />
            </label>
            <label>
              {factor ? 'Why do these factors work?' : 'How did you get the middle term?'}{' '}
              <small>Optional</small>
              <textarea
                autoComplete="off"
                spellCheck={false}
                aria-label="Your explanation"
                rows={2}
                placeholder="Explain in your own words"
                value={why}
                onChange={(e) => setWhy(e.target.value)}
              />
            </label>
            <button className="primary">
              <Send size={17} />
              {count ? 'Check again' : 'Submit answer'}
            </button>
            <div aria-live="polite" ref={feedback}>
              {error && <p className="error">{error}</p>}
              {last && (
                <div className={'patch-result' + (success ? ' success' : '')}>
                  <h4>
                    {success && <CheckCircle2 size={18} />}Attempt {count} ·{' '}
                    {last.assisted ? 'Assisted' : 'No hint used'}
                  </h4>
                  <p>{last.grade.message}</p>
                  {last.example && (
                    <p>
                      At x = {String(last.example.x)}, {String(last.example.left)}{' '}
                      {last.example.left === last.example.right ? '=' : '≠'}{' '}
                      {String(last.example.right)}.{' '}
                      {last.example.left === last.example.right
                        ? 'They match here. Try another value.'
                        : 'That breaks the claim.'}
                    </p>
                  )}
                  {success && (
                    <button className="challenge" type="button" onClick={next}>
                      {factor ? 'Return to squared sum' : 'Try the sign lesson'}
                      <ArrowRight size={16} />
                    </button>
                  )}
                </div>
              )}
            </div>
          </form>
          {last && 'diagnosis' in last.grade && <Investigation data={last.grade.diagnosis} />}
        </section>
        <aside>
          <RecordCard {...{ first, count, hinted, modeled, factor }} />
          <section className="card support">
            <h2>
              <PencilLine size={21} />
              Check your thinking
            </h2>
            {!first ? (
              <p>Hints and an example explanation unlock after you submit.</p>
            ) : (
              <>
                {!hinted ? (
                  <button onClick={() => setHinted(true)}>
                    <Lightbulb size={17} />
                    Show hint
                  </button>
                ) : factor ? (
                  <p>Which two integers multiply to −25 and add to zero?</p>
                ) : (
                  <p>
                    Write ({a}x + {b})({a}x + {b}). Multiply each term in the first bracket by both
                    terms in the second. Which products contain just one x?
                  </p>
                )}
                {!modeled ? (
                  <button onClick={() => setModeled(true)}>
                    <BookOpen size={17} />
                    Show model explanation
                  </button>
                ) : (
                  <div className="model-answer">
                    <b>Compare your reasoning</b>
                    {factor ? (
                      <p>
                        (x − 5)(x + 5) gives x² + 5x − 5x − 25. The middle terms cancel and the
                        constants multiply to −25.
                      </p>
                    ) : (
                      <>
                        <p>
                          {a}x × {b} and {b} × {a}x each give {a * b}x. Together they give{' '}
                          {2 * a * b}x.
                        </p>
                        <p>
                          {target} = {a * a}x² + {2 * a * b}x + {b * b}
                        </p>
                      </>
                    )}
                    <p>Did you explain both products? Your words are for self-review only.</p>
                  </div>
                )}
              </>
            )}
          </section>
        </aside>
      </div>
    </>
  )
}
