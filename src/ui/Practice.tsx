import { useRef, useState } from 'react'
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Lightbulb,
  PencilLine,
  Send,
  History,
  ChartColumn,
  FlaskConical,
} from 'lucide-react'
import { grade, testClaim, type squareQuestion } from '../lessons/practice.js'
import { Signs } from './Signs.js'
import { Adaptive } from './Adaptive.js'
import { Challenge } from './Challenge.js'
import { Report } from './Report.js'
import { recommendation, summarize, type Submission } from '../lessons/report.js'
import { finish, observe, observation, select, startProfile, type Attempt as Observation } from '../lessons/adaptive.js'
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
  const [stage, setStage] = useState<'square' | 'signs' | 'factor' | 'adaptive'>('square')
  const [profile, setProfile] = useState(() => startProfile(question.target))
  const [round, setRound] = useState<Pick<ReturnType<typeof select>, 'exercise' | 'review'> & { targeted: boolean; id: number }>()
  const [origin, setOrigin] = useState<'square' | 'signs' | 'factor'>('square')
  const [events, setEvents] = useState<Submission[]>([])
  const [report, setReport] = useState(false)
  const [challenge, setChallenge] = useState<'new' | 'open' | 'paused'>('new')
  const suggested = recommendation(profile, round)
  function record(attempt: Observation, completed?: Observation[], slots = false) {
    const entry: Submission = stage === 'adaptive' && round
      ? { task: round.id, mode: round.review ? 'review' : round.exercise.transfer ? 'transfer' : 'guided', attempt }
      : { task: slots ? 'slots' : stage === 'factor' ? 'factor' : stage === 'signs' ? 'signs' : 'square',
          mode: stage === 'signs' ? 'guided' : 'practice', attempt }
    setEvents(previous => [...previous, entry])
    setProfile(previous => {
      const updated = observe(previous, attempt)
      return completed && round ? finish(updated, round.exercise, completed, round.review) : updated
    })
  }
  function advance() {
    const transferFrom = round && !round.exercise.transfer ? round.exercise : undefined
    const selected = select(profile, transferFrom)
    setRound({ exercise: selected.exercise, review: selected.review, targeted: profile.pending.length > 0, id: profile.history.length })
    setProfile(selected.profile)
    next('adaptive')
  }
  const [factorStarted, setFactorStarted] = useState(false)
  function next(value: typeof stage) {
    setReport(false)
    if (value === 'adaptive' && stage !== 'adaptive') setOrigin(stage)
    if (value === 'factor') setFactorStarted(true)
    setStage(value)
    window.scrollTo(0, 0)
    requestAnimationFrame(() =>
      document.getElementById('practice-title')?.focus({ preventScroll: true }),
    )
  }
  return (
    <>
      {report && (
        <Report summary={summarize(events, profile)} suggested={suggested}
          back={() => next(stage)}
          go={() => suggested.action === 'resume' ? next('adaptive') : advance()} />
      )}
      {challenge !== 'new' && (
        <div hidden={challenge !== 'open'}>
          <Challenge back={() => { setChallenge('paused'); next(stage) }} />
        </div>
      )}
      <div hidden={report || challenge === 'open'}>
      <div className="intro">
        <div>
          <h1 id="practice-title" tabIndex={-1}>
            {stage === 'adaptive' ? <>Adaptive <span>practice</span></> : stage === 'signs' ? (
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
            {stage === 'adaptive'
              ? round?.exercise.transfer ? 'Apply the same idea to a different problem.' : 'Make a prediction, test it and repair the rule.'
              : stage === 'square'
              ? 'Test a new claim and expand the square without the diagram.'
              : stage === 'signs'
                ? 'Compare a difference of squares with a squared difference.'
                : 'Factor a new expression without the sign slots.'}
          </p>
        </div>
        <img src={mascot} alt="" />
      </div>
      <div className="path-nav">
        {stage === 'adaptive' ? (
          <button className="path-button" onClick={() => next(origin)}>Back to guided practice</button>
        ) : (
          <button className="path-button" onClick={() => round ? next('adaptive') : advance()}>
            {round ? 'Resume adaptive practice' : 'Start adaptive practice'} <ArrowRight size={16} />
          </button>
        )}
        <button className="path-button" onClick={() => {
          setChallenge('open')
          window.scrollTo(0, 0)
          requestAnimationFrame(() => document.getElementById('claim-title')?.focus({ preventScroll: true }))
        }}>
          <FlaskConical size={17} /> {challenge === 'paused' ? 'Resume challenge' : 'Counterexample challenge'}
        </button>
        <button className="report-link" onClick={() => {
          setReport(true)
          window.scrollTo(0, 0)
          requestAnimationFrame(() => document.getElementById('report-title')?.focus({ preventScroll: true }))
        }}>
          <ChartColumn size={17} /> Learning report
        </button>
      </div>
      {round && (
        <div hidden={stage !== 'adaptive'}>
          <Adaptive key={round.id}
            q={round.exercise} targeted={round.targeted} review={round.review} onAttempt={record} next={advance} />
        </div>
      )}
      <div hidden={stage !== 'square'}>
        <QuestionTask question={question} factor={false} next={() => next('signs')} record={record} />
      </div>
      {(stage === 'signs' || (stage === 'adaptive' && origin === 'signs')) && (
        <div hidden={stage !== 'signs'}>
          <Signs next={() => next('factor')} record={(attempt, slots) => record(attempt, undefined, slots)} />
        </div>
      )}
      {factorStarted && (
        <div hidden={stage !== 'factor'}>
          <QuestionTask question={question} factor next={() => next('square')} record={record} />
        </div>
      )}
      {stage === 'signs' && (
        <button className="hint" onClick={() => next('square')}>
          Return to squared sum
        </button>
      )}
      </div>
    </>
  )
}

function QuestionTask({
  question,
  factor,
  next,
  record,
}: {
  question: Question
  factor: boolean
  next: () => void
  record: (attempt: Observation) => void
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
    record(observation(result, entry.assisted))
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
