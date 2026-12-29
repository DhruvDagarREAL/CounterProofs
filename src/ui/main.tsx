import { useEffect, useLayoutEffect, useState, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import {
  CircleHelp,
  RotateCcw,
  EqualNot,
  Pencil,
  Minus,
  Plus,
  Pin,
  Infinity as Always,
  Shuffle,
  HelpCircle,
  X,
  Lightbulb,
  ChevronRight,
  BookOpenCheck,
  Check,
  CheckCircle2,
  ArrowRight,
  NotebookPen,
  ArrowLeft,
  Sigma,
  ChartSpline,
  Waves,
  CircleDot,
  TriangleRight,
} from 'lucide-react'
import { topics, type Topic } from '../lessons/topics.js'
import { TopicLab } from './TopicLab.js'
import { check, hasSteps, readable, trial, trialInput, type Result } from '../math/index.js'
import { squareLesson } from '../lessons/square.js'
import { AreaLesson } from './AreaLesson.js'
import { SquarePreview } from './SquarePreview.js'
import { Practice } from './Practice.js'
import { Investigation } from './Investigation.js'
import { diagnose } from '../lessons/diagnosis.js'
import { squareQuestion } from '../lessons/practice.js'
import mascot from './mascot.svg'
import '@fontsource-variable/dm-sans'
import '@fontsource-variable/space-grotesk'
import '@fontsource/kalam/latin-700.css'
import './style.css'
import './area.css'
import './practice.css'
import './topics.css'
import './journey.css'

const icons = {
  Algebra: Sigma,
  Functions: ChartSpline,
  Sine: Waves,
  Cosine: CircleDot,
  Geometry: TriangleRight,
}
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
function initialTopic() {
  const param = new URLSearchParams(location.search).get('topic')
  return topics.find((name) => name.toLowerCase() === param?.toLowerCase()) ?? 'Algebra'
}

type Verdict = Extract<Result, { status: 'verified' | 'different' }>
type PinData = ReturnType<typeof trial> & { assisted: boolean }
const sample = ['(x + 3)²', 'x² + 9'] as const
const options = [
  ['Always true', Always],
  ['Only sometimes', Shuffle],
  ['Unsure', HelpCircle],
] as const
const formatValue = (v: bigint) => String(v).replace('-', '−')

function Proof({ result }: { result: Verdict }) {
  const [a, b] = result.expressions
  const verified = result.status === 'verified'
  return (
    <>
      <h2>Exact proof</h2>
      <h3>{verified ? 'True for every real x' : 'Not true for every real x'}</h3>
      {result.status === 'different' && (
        <p>
          At x = {formatValue(result.witness.x)}, the left side gives{' '}
          {formatValue(result.witness.left)} and the right gives {formatValue(result.witness.right)}
          . One counterexample disproves an identity.
        </p>
      )}
      <p>
        Expand both sides and compare the coefficient of each power of x. Subtract the right side
        from the left.
      </p>
      <table>
        <thead>
          <tr>
            <th>Term</th>
            <th>Left</th>
            <th>Right</th>
            <th>Gap</th>
          </tr>
        </thead>
        <tbody>
          {Array.from(
            { length: Math.max(a!.coefficients.length, b!.coefficients.length) },
            (_, i) => (
              <tr key={i}>
                <th>{['Constant', 'x', 'x²', 'x³', 'x⁴'][i]}</th>
                {[a!.coefficients, b!.coefficients, result.difference].map((list, j) => (
                  <td key={j}>{formatValue(list[i] ?? 0n)}</td>
                ))}
              </tr>
            ),
          )}
        </tbody>
      </table>
      {result.status === 'different' && <Investigation data={diagnose(result)} />}
      <p>
        {verified
          ? 'Every coefficient matches. The difference is zero for every real x.'
          : 'The coefficients differ, so the two polynomials cannot agree everywhere.'}
      </p>
    </>
  )
}

function App() {
  const [topic, setTopic] = useState<Topic>(initialTopic)
  const [labRound, setLabRound] = useState(0)
  const [reduce, setReduce] = useState(false)
  const [systemReduce, setSystemReduce] = useState(motionPreference.matches)
  useEffect(() => {
    const update = () => setSystemReduce(motionPreference.matches)
    motionPreference.addEventListener('change', update)
    return () => motionPreference.removeEventListener('change', update)
  }, [])
  const algebra = topic === 'Algebra'
  function go(to: Topic) {
    const url = new URL(location.href)
    url.searchParams.set('topic', to.toLowerCase())
    url.hash = ''
    history.replaceState(null, '', url)
    setTopic(to)
    window.scrollTo(0, 0)
  }
  const [practice, setPractice] = useState(false)
  const previousPractice = useRef(practice)
  // Move focus as the view opens. A later animation frame can steal focus
  // from a student who has already started typing in the new view.
  useLayoutEffect(() => {
    if (previousPractice.current === practice) return
    previousPractice.current = practice
    const heading = practice
      ? document.querySelector<HTMLElement>('.practice h1:not([hidden] *)')
      : document.getElementById('experiment-title')
    heading?.focus({ preventScroll: true })
  }, [practice])
  const [question, setQuestion] = useState<ReturnType<typeof squareQuestion> | null>(null)
  const seen = useRef(new Set<string>())
  const [session, setSession] = useState(0)
  const [left, setLeft] = useState<string>(sample[0])
  const [right, setRight] = useState<string>(sample[1])
  const [raw, setRaw] = useState('0')
  const [prediction, predict] = useState('')
  const [pins, setPins] = useState<PinData[]>([])
  const [tried, setTried] = useState(false)
  const [assisted, setAssisted] = useState(false)
  const [round, setRound] = useState(0)
  const [panel, setPanel] = useState<'help' | 'proof' | 'chain'>('help')
  const [chain, setChain] = useState('')
  const steps = panel === 'chain' && chain ? check(chain) : null
  const dialog = useRef<HTMLDialogElement>(null)
  const open = (what: typeof panel) => {
    setPanel(what)
    dialog.current?.showModal()
    if (what === 'chain') requestAnimationFrame(() => document.getElementById('chain')?.focus())
  }
  const edit = (a: string, b: string) => {
    setChain('')
    setRound((previous) => previous + 1)
    setLeft(a)
    setRight(b)
    setPins([])
    predict('')
    setTried(false)
    setAssisted(false)
    setRaw('0')
  }
  const result = hasSteps(left) || hasSteps(right) ? null : check(left + '=' + right)
  const valid = result?.status === 'verified' || result?.status === 'different' ? result : null
  const problem = !result
    ? 'Enter one expression on each side without an equals sign.'
    : 'message' in result
      ? (result.line === 1 ? 'Left' : 'Right') + ' side · Column ' + result.column + ' · ' + result.message
      : ''
  const n = trialInput(raw)
  const inRange = n !== null
  const values =
    valid && inRange ? trial(valid.expressions[0]!, valid.expressions[1]!, BigInt(n)) : null
  const same = values?.left === values?.right
  const lesson = valid && squareLesson(valid.expressions[0]!, valid.expressions[1]!)
  const leftKey = valid?.expressions[0]?.coefficients.join(',')
  useEffect(() => {
    if (leftKey) seen.current.add(leftKey)
  }, [leftKey])
  function showPractice(active: boolean) {
    if (active && !question) {
      const choices = [squareQuestion(2, 3), squareQuestion(3, 4), squareQuestion(2, 6)]
      setQuestion(
        choices.find(({ a, b }) => !seen.current.has([b * b, 2 * a * b, a * a].join(','))) ??
          choices[0]!,
      )
    }
    setPractice(active)
    window.scrollTo(0, 0)
  }
  const pinned = pins.some((p) => p.x === values?.x)
  const canCompare = lesson && n === 0 && pins.every(p => p.x === 0n || p.x === 2n)
  function compare() {
    if (!lesson) return
    setPins([0n, 2n].map(x => pins.find(p => p.x === x) ?? {
      ...trial(lesson.left, lesson.right, x), assisted: x === 2n,
    }))
    change('2', true)
    document.getElementById('trial-result')?.focus({ preventScroll: true })
  }
  function change(value: string, hint = false) {
    setRaw(value)
    setAssisted(hint)
    if (valid && trialInput(value) !== null) setTried(true)
  }
  function step(delta: number) {
    change(String((inRange ? n : 0) + delta))
  }
  function hint() {
    if (valid?.status === 'different') change(String(valid.witness.x), true)
    else if (valid) open('proof')
  }
  return (
    <div className={reduce || systemReduce ? 'no-motion' : ''}>
      <header>
        <div className="bar">
          <div className="brand">
            <span>
              <EqualNot size={25} strokeWidth={3} />
            </span>
            CounterProof
          </div>
          {algebra ? (
            <button className="practice-link" onClick={() => showPractice(!practice)}>
              {practice ? (
                <>
                  <ArrowLeft size={17} />
                  Experiment
                </>
              ) : (
                <>
                  <NotebookPen size={17} />
                  Practice
                </>
              )}
            </button>
          ) : (
            <label className="motion-control">
              <input
                type="checkbox"
                checked={reduce}
                onChange={(e) => setReduce(e.target.checked)}
              />
              Reduce motion
            </label>
          )}
          {algebra && !practice && (
            <button className="help" onClick={() => open('help')}>
              <CircleHelp size={18} />
              How it works
            </button>
          )}
          <button
            className="reset"
            onClick={() =>
              !algebra
                ? setLabRound((r) => r + 1)
                : practice
                  ? setSession((s) => s + 1)
                  : edit(...sample)
            }
          >
            <RotateCcw size={16} />
            {algebra && practice ? 'Start fresh' : 'Reset'}
          </button>
        </div>
      </header>
      {!practice && (
        <nav className="topics" aria-label="Math topics">
          {topics.map((name) => {
            const Icon = icons[name]
            return (
              <button key={name} aria-pressed={topic === name} onClick={() => go(name)}>
                <Icon size={19} />
                {name}
              </button>
            )
          })}
        </nav>
      )}
      {!algebra && (
        <TopicLab key={topic + labRound} topic={topic} go={go} reduced={reduce || systemReduce} />
      )}
      {question && (
        <main hidden={!practice} className="practice">
          <Practice key={session} question={question} />
        </main>
      )}
      <main hidden={practice || !algebra} className="algebra">
        <div className="intro">
          <div>
            <h1 id="experiment-title" tabIndex={-1}>
              Does this work for{' '}
              <span>
                every <i>x</i>?
              </span>
            </h1>
            <p>{lesson ? 'Predict, test, then repair the rule.' : 'Predict, test, then compare coefficients.'}</p>
          </div>
          <img src={mascot} alt="" />
        </div>
        <div className="layout">
          <section className="experiment card" aria-label="Check an identity or rewrite">
            <div className="paper">
              <div className="equation">
                {[left, right].map((v, i) => (
                  <label key={i}>
                    <input
                      aria-label={i ? 'Right expression' : 'Left expression'}
                      spellCheck={false}
                      autoComplete="off"
                      value={v}
                      onPaste={(event) => {
                        const text = event.clipboardData.getData('text/plain')
                        if (!hasSteps(text)) return
                        event.preventDefault()
                        setChain(text)
                        open('chain')
                      }}
                      onChange={(e) =>
                        i ? edit(left, e.target.value) : edit(e.target.value, right)
                      }
                      onFocus={(e) => e.currentTarget.select()}
                    />
                    <Pencil size={16} />
                  </label>
                ))}
                <span>=</span>
              </div>
              {valid && (
                <div className="reading">
                  Read as {valid.expressions.map((e) => readable(e.tree)).join(' = ')}
                </div>
              )}
              <section className="prediction" aria-label="Your prediction">
                {options.map(([name, Icon]) => (
                  <button
                    key={name}
                    disabled={!valid}
                    aria-pressed={prediction === name}
                    onClick={() => predict(name)}
                  >
                    <Icon size={21} />
                    {name}
                    {prediction === name && <Check size={15} />}
                  </button>
                ))}
              </section>
              <div aria-live="polite" className="feedback" id="trial-result" tabIndex={-1}>
                {values ? (
                  <>
                    <div className="numbers" key={raw}>
                      <div>
                        Left side<strong className={String(values.left).length > 4 ? 'long-value' : ''}>{formatValue(values.left)}</strong>
                      </div>
                      <b className={same ? '' : 'wrong'}>{same ? '=' : '≠'}</b>
                      <div>
                        Right side<strong className={String(values.right).length > 4 ? 'long-value' : ''}>{formatValue(values.right)}</strong>
                      </div>
                    </div>
                    <div className={'badge ' + (same ? '' : 'wrong')}>
                      {same ? <CheckCircle2 size={18} /> : <EqualNot size={18} />}
                      {same ? 'They match' : 'They differ'} at x = {formatValue(values.x)}
                      {assisted ? ' · Assisted' : ''}
                    </div>
                    {same ? <small>This trial alone cannot prove an identity.</small> : (
                      <small>Left − right = {formatValue(values.left - values.right)}</small>
                    )}
                  </>
                ) : (
                  <p className="error">{problem || 'Enter an integer from −20 to 20.'}</p>
                )}
              </div>
            </div>
            <div className="controls">
              <div className="row">
                <label htmlFor="trial">x =</label>
                <div className="stepper">
                  <button
                    aria-label="Decrease x"
                    disabled={inRange && n === -20}
                    onClick={() => step(-1)}
                  >
                    <Minus />
                  </button>
                  <input
                    id="trial"
                    aria-label="Trial x"
                    value={raw}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) => change(e.target.value)}
                    onKeyDown={(e) => {
                      if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
                        e.preventDefault()
                        const d = e.key === 'ArrowUp' ? 1 : -1
                        if (!inRange || Math.abs(n + d) <= 20) step(d)
                      }
                      if (e.key === 'Enter' && values) setTried(true)
                    }}
                  />
                  <button
                    aria-label="Increase x"
                    disabled={inRange && n === 20}
                    onClick={() => step(1)}
                  >
                    <Plus />
                  </button>
                </div>
                <button
                  className="primary"
                  disabled={!values || pinned}
                  onClick={() => {
                    if (values) {
                      setPins([...pins.slice(-1), { ...values, assisted }])
                      setTried(true)
                    }
                  }}
                >
                  {pinned ? <Check size={19} /> : <Pin size={18} />}{' '}
                  {pinned ? 'Pinned' : pins.length === 2 ? 'Replace oldest' : 'Pin trial'}
                </button>
              </div>
              <div className="trial-actions">
                {canCompare && (
                  <button className="compare-zero" onClick={compare}>
                    Compare x = 0 and 2 <ArrowRight size={16} />
                  </button>
                )}
                {lesson && n !== null && n > 0 && n <= 10 && (
                  <a className="quick-square" href="#square">Explore the square <ArrowRight size={15} /></a>
                )}
                <button
                  className="hint"
                  disabled={!valid || !tried || !values}
                  title="Try a value or pin a trial first"
                  onClick={hint}
                >
                  <Lightbulb size={17} />
                  {tried && valid?.status === 'verified'
                    ? 'See why every value matches'
                    : 'Find a value for me'}
                </button>
              </div>
            </div>
            <div className="tools">
              <button onClick={() => open('chain')}>Check steps</button>
              <button className="proof" disabled={!valid} onClick={() => open('proof')}>
                <BookOpenCheck size={21} />
                View exact proof
                <ChevronRight size={19} />
              </button>
            </div>
          </section>
          <aside>
            {lesson && <SquarePreview lesson={lesson} x={n} showTwo={() => change('2', true)} />}
            <section className="card pins">
              <h2>
                <Pin size={21} />
                Pinned trials
              </h2>
              <div aria-live="polite">
                {pins.length === 0 && <p className="pin-note">Pin a trial, change x, then pin another.</p>}
                {pins.map((p, i) => {
                  return (
                    <div className="slot saved" key={i}>
                      <b>x = {formatValue(p.x)}</b>
                      <span>
                        {formatValue(p.left)} {p.left === p.right ? '=' : '≠'}{' '}
                        {formatValue(p.right)}
                        {p.assisted && <small>Assisted</small>}
                      </span>
                      <button
                        aria-label={'Unpin x = ' + p.x}
                        onClick={() => setPins(pins.filter((entry) => entry !== p))}
                      >
                        <X size={16} />
                      </button>
                    </div>
                  )
                })}
                {pins.length === 1 && <p className="pin-note">Try a different x and pin it here.</p>}
                {pins.some(p => p.left !== p.right) && (
                  <p className="pin-note disproof">
                    <CheckCircle2 size={17} />
                    {prediction === 'Only sometimes' && pins.some(p => p.left === p.right)
                      ? 'Your prediction fits both trials. One match and one counterexample.'
                      : 'One mismatch disproves the rule.'}
                  </p>
                )}
              </div>
            </section>
          </aside>
        </div>
        {lesson && (
          <AreaLesson
            reduce={reduce}
            setReduce={setReduce}
            practice={() => showPractice(true)}
            key={round}
            lesson={lesson}
            x={inRange ? n : null}
            change={(next, assisted) => change(String(next), assisted)}
          />
        )}
      </main>
      <dialog ref={dialog} aria-label={panel === 'help' ? 'How it works' : 'Exact proof'}>
        <button className="close" aria-label="Close" onClick={() => dialog.current?.close()}>
          <X />
        </button>
        {panel === 'chain' ? (
          <>
            <h2>Check steps</h2>
            <label htmlFor="chain">
              Enter two to five expressions, one per line or separated by =. This checks rewrites of
              the same quantity.
            </label>
            <textarea
              id="chain"
              autoComplete="off"
              spellCheck={false}
              rows={6}
              value={chain}
              onChange={(e) => setChain(e.target.value)}
            />
            <div aria-live="polite">
              {steps &&
                ('message' in steps ? (
                  <p className="error">
                    Step {steps.line} · Column {steps.column} · {steps.message}
                  </p>
                ) : steps.status === 'verified' ? (
                  <p>All {steps.expressions.length} steps agree for every real x. Every coefficient matches.</p>
                ) : (
                  <p>
                    Steps {steps.pair.join(' → ')} differ. At x = {String(steps.witness.x)}, the
                    values are {String(steps.witness.left)} and {String(steps.witness.right)}.
                  </p>
                ))}
              {steps?.status === 'different' && <Investigation data={diagnose(steps)} />}
              {steps?.expressions.map((e, i) => (
                <p key={i}>
                  {i + 1}. {readable(e.tree)}
                </p>
              ))}
            </div>
          </>
        ) : panel === 'proof' && valid ? (
          <Proof result={valid} />
        ) : (
          <>
            <h2>How it works</h2>
            <p>
              Check an identity or rewrite. The question is whether both sides agree for every real
              x. This lab doesn’t solve equations for x.
            </p>
            <ol>
              <li>Predict whether the rule holds. Your prediction never affects the math.</li>
              <li>
                Type an integer from −20 to 20 or use the stepper. Pin two trials to compare them.
              </li>
              <li>
                After trying a value, ask for a hint or open the exact proof. One mismatch is enough
                to break a rule.
              </li>
            </ol>
            <p>
              For a squared sum like (2x+3)² compared with 4x²+9, explore the square at x from 0 to
              10. Select each strip, then check a term to add. The original claim and its pinned
              trials stay above.
            </p>
            <h3>Edit either side</h3>
            <p>
              Use x, integers up to 999, +, −, ×, ·, parentheses and powers 1–4. Try 2x or (x+5)^2.
              A power applies before a leading minus. Compare −x² with (−x)².
              Each side allows 120 characters, 8 nested parentheses and degree 4 at each step. Edits
              start a new round.
            </p>
          </>
        )}
      </dialog>
    </div>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
