import { useRef, useState } from 'react'
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Minus,
  Plus,
  RotateCcw,
  Expand,
  Shrink,
} from 'lucide-react'
import { areas, checkRepair, patchedTrial, type Lesson } from '../lessons/square.js'
import { Formula } from './Formula.js'

type Model = NonNullable<ReturnType<typeof areas>>
type Strip = 'Top' | 'Side'
type Props = {
  lesson: Lesson
  x: number | null
  change: (x: number, assisted?: boolean) => void
  practice: () => void
  reduce: boolean
  setReduce: (value: boolean) => void
}
const term = (a: number) => (a === 1 ? 'x' : a + 'x')
const signed = (v: bigint) => String(v).replace('-', '−')

function RepairBars({ model, residual, reference }: {
  model: Model
  residual: bigint
  reference: number
}) {
  const strips = model.strip * 2
  const patch = BigInt(strips) - residual
  // Show lengths only for nonnegative, drawable quantities. The verdict
  // always uses the exact residual, including outside this visual range.
  if (patch < 0n || patch > 999n) return null
  const scale = Math.max(reference, strips, Number(patch))
  return (
    <div className="repair-bars">
      <div>
        <span>Gold strips</span>
        <div aria-hidden="true"><i style={{ width: strips / scale * 100 + '%' }} /></div>
        <b>{model.strip} + {model.strip}</b>
      </div>
      <div>
        <span>Your term</span>
        <div aria-hidden="true"><i style={{ width: Number(patch) / scale * 100 + '%' }} /></div>
        <b>{String(patch)}</b>
      </div>
    </div>
  )
}

function Square({
  lesson,
  model,
  active,
  found,
  select,
  verified,
}: {
  lesson: Lesson
  model: Model
  active: Strip | null
  found: Strip[]
  select: (key: Strip) => void
  verified: boolean
}) {
  const { a, b } = lesson
  const [apart, setApart] = useState(false)
  const gap = apart && model.width !== 0 ? 10 : 0
  // Keep a common ruler through x=2 so changing 2 to 1 shrinks both strips.
  const scale = 260 / Math.max(2 * a + b, model.side)
  const w = model.width * scale
  const h = b * scale
  const start = (260 - w - h) / 2 + 48
  const split = start + w
  const top = start + h
  const regions = [
    { x: start, y: top, width: w, height: w, value: model.variable },
    { x: split, y: start, width: h, height: h, value: model.constant },
    { x: start, y: start, width: w, height: h, value: model.strip, key: 'Top' as const },
    { x: split, y: top, width: h, height: w, value: model.strip, key: 'Side' as const },
  ]
  return (
    <div className="canvas">
      <svg
        viewBox="0 -12 340 346"
        role="img"
        aria-label={`Square of side ${model.side}, split into lengths ${model.width} and ${b}. Areas in square units. See the region descriptions below.`}
      >
        <defs>
          <pattern
            id="hatch"
            width="10"
            height="10"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(40)"
          >
            <rect width="10" height="10" fill="#fff0bd" />
            <path d="M0 0V10" stroke="#f4c45e" strokeWidth="3" />
          </pattern>
        </defs>
        {regions.map(({ x, y, width, height, value, key }, i) => {
          if (width === 0 || height === 0) return null
          const picked = key && (verified || found.includes(key))
          const fill = key && !picked ? 'url(#hatch)' : key ? '#ffe09a' : '#cce4ff'
          return (
            <g
              key={i}
              style={{
                transform:
                  'translate(' +
                  (x === start ? -gap : gap) +
                  'px, ' +
                  (y === start ? -gap : gap) +
                  'px)',
              }}
              className={key ? 'strip-shape' : ''}
              onClick={key ? () => select(key) : undefined}
            >
              <rect
                x={x}
                y={y}
                width={width}
                height={height}
                stroke="currentColor"
                strokeWidth="2"
                fill={fill}
              />
              {key === active && (
                <rect
                  x={x + 3}
                  y={y + 3}
                  width={width - 6}
                  height={height - 6}
                  fill="none"
                  stroke="#6843cd"
                  strokeWidth="4"
                />
              )}
              {width >= String(value).length * 15 + 10 && height >= 32 && (
                <text x={x + width / 2} y={y + height / 2} className="area-value">
                  {value}
                </text>
              )}
            </g>
          )
        })}
        {w > 0 && (
          <>
            <text x={start + w / 2 - gap} y={start - 18 - gap}>
              {model.width}
            </text>
            <text x={start - 20 - gap} y={top + w / 2 + gap}>
              {model.width}
            </text>
          </>
        )}
        <text x={split + h / 2 + gap} y={start - 18 - gap}>
          {b}
        </text>
        <text x={start - 20 - gap} y={start + h / 2 - gap}>
          {b}
        </text>
      </svg>
      <p className="scale">
        Side {model.side} · {model.side} × {model.side} = {model.total} square units
      </p>
      <small>{model.side > 2 * a + b ? 'Rescaled to fit' : 'Same scale for x = 0, 1 and 2'}</small>
      {model.width > 0 && (
        <button className="split-control" aria-pressed={apart} onClick={() => setApart(!apart)}>
          {apart ? (
            <>
              <Shrink size={16} />
              Join the pieces
            </>
          ) : (
            <>
              <Expand size={16} />
              Separate the pieces
            </>
          )}
        </button>
      )}
    </div>
  )
}

export function AreaLesson({ lesson, x, change, practice, reduce, setReduce }: Props) {
  const section = useRef<HTMLElement>(null)
  const { a, b } = lesson
  const model = x === null ? null : areas(lesson, x)
  const [active, setActive] = useState<Strip | null>(null)
  const [found, setFound] = useState<Strip[]>([])
  const [draft, setDraft] = useState('')
  const [repair, setRepair] = useState<ReturnType<typeof checkRepair> | null>(null)
  const verified = repair?.status === 'verified'
  const current =
    repair && repair.status !== 'error' && x !== null
      ? patchedTrial(lesson, repair.patch, BigInt(x))
      : null
  function select(key: Strip) {
    setActive(key)
    if (!found.includes(key)) setFound([...found, key])
  }
  const ax = term(a)
  const baseline = term(a * a) + '² + ' + b * b
  const sum = '(' + ax + ' + ' + b + ')²'
  const count = found.length
  return (
    <section
      ref={section}
      className={'card area-lesson' + (reduce ? ' still' : '')}
      id="square"
      tabIndex={-1}
      aria-label="Explore the square"
    >
      <div className="area-header">
        <div>
          <h2>
            {verified
              ? 'You repaired the rule!'
              : model?.strip
                ? 'Where did the ' + 2 * model.strip + ' go?'
                : 'Explore the square'}
          </h2>
          <p>
            <Formula>{sum + ' = (' + ax + ' + ' + b + ')(' + ax + ' + ' + b + ')'}</Formula>
          </p>
        </div>
        <div className="area-controls">
          <button
            aria-label="Decrease model x"
            disabled={x === null || x <= -20}
            onClick={() => change(x! - 1)}
          >
            <Minus size={18} />
          </button>
          <strong aria-live="polite">x = {x ?? '?'}</strong>
          <button
            aria-label="Increase model x"
            disabled={x === null || x >= 20}
            onClick={() => change(x! + 1)}
          >
            <Plus size={18} />
          </button>
        </div>
      </div>
      {current && (
        <div className={'patch-summary' + (verified ? ' complete' : '')}>
          <span>
            Testing {baseline} + ({draft})
          </span>
          <b>
            {signed(current.left)} {current.residual === 0n ? '=' : '≠'} {signed(current.right)} at
            x = {x}
          </b>
        </div>
      )}
      <div className="area-body">
        <div className="drawing">
          {model ? (
            <>
              <Square {...{ lesson, model, active, found, select, verified }} />
              <div className="counted">
                <span />
                Counted squares
              </div>
              <p>
                {ax} × {ax} = {model.width} × {model.width} = {model.variable}
              </p>
              <p>
                {b} × {b} = {model.constant}
              </p>
              {x === 0 && (
                <p className="zero">
                  At zero, three regions collapse.{' '}
                  <button onClick={() => change(2)}>
                    Try x = 2 <ArrowRight size={16} />
                  </button>
                </p>
              )}
            </>
          ) : (
            <div className="no-square">
              <h3>Numerical view</h3>
              <p>
                {x === null
                  ? 'Enter a valid trial above.'
                  : x < 0
                    ? 'A negative length can’t form a square. The algebra still works for negative x.'
                    : 'The diagram covers whole steps from 0 to 10.'}
              </p>
              <button onClick={() => change(2)}>
                <RotateCcw size={16} />
                Return to x = 2
              </button>
            </div>
          )}
        </div>
        <div className="work">
          {model && (
            <div className="pieces">
              <h3>
                {verified
                  ? 'Both strips counted'
                  : count === 2
                    ? 'Both strips found'
                    : x === 0
                      ? 'Why do they match?'
                      : 'Find both missing strips'}
                <span>{verified ? 'Verified' : count + ' / 2'}</span>
              </h3>
              <p>
                {x === 0
                  ? 'Both strips have zero area here. Increase x to reveal them.'
                  : count === 2 || verified
                    ? 'Select a strip to highlight its two factors.'
                    : 'Select each strip to see its product in the expansion.'}
              </p>
              <div className="factors">
                (<mark className={active === 'Top' ? 'lit' : ''}>{ax}</mark> +{' '}
                <mark className={active === 'Side' ? 'lit' : ''}>{b}</mark>) (
                <mark className={active === 'Side' ? 'lit' : ''}>{ax}</mark> +{' '}
                <mark className={active === 'Top' ? 'lit' : ''}>{b}</mark>)
              </div>
              {(['Top', 'Side'] as const).map((key) => {
                const picked = verified || found.includes(key)
                const upper = key === 'Top'
                return (
                  <button
                    key={key}
                    className="piece"
                    aria-pressed={active === key}
                    onClick={() => select(key)}
                  >
                    <span className={'tile' + (picked ? ' placed' : '')}>
                      {picked && <Check size={17} />}
                    </span>
                    <span>
                      <b>{key} strip</b>
                      <small>
                        {upper ? model.width : b} × {upper ? b : model.width} = {model.strip}
                      </small>
                    </span>
                    <span>
                      {picked ? (
                        <>
                          {upper ? ax : b} × {upper ? b : ax} = {term(a * b)}
                        </>
                      ) : (
                        'Missing'
                      )}
                    </span>
                  </button>
                )
              })}
              <p className="strip-total">
                Both strips{' '}
                {(count === 2 || verified) && (
                  <strong>
                    {term(a * b)} + {term(a * b)} ={' '}
                  </strong>
                )}
                <b>{2 * model.strip} square units</b>
              </p>
            </div>
          )}
          <form
            onSubmit={(event) => {
              event.preventDefault()
              setRepair(checkRepair(lesson, draft))
            }}
          >
            <label htmlFor="patch">What would you add to the right side?</label>
            <div className="patch-line">
              <span>{baseline} +</span>
              <input
                id="patch"
                aria-label="Repair term"
                spellCheck={false}
                autoComplete="off"
                placeholder="Your term"
                value={draft}
                onChange={(e) => {
                  setDraft(e.target.value)
                  setRepair(null)
                }}
              />
              <button className="primary" disabled={x === null}>
                Check repair
              </button>
            </div>
            {!repair && model && model.strip > 0 && (
              <button
                className="try-patch"
                type="button"
                onClick={() => {
                  setDraft(String(2 * model.strip))
                  document.getElementById('patch')?.focus()
                }}
              >
                Would adding {2 * model.strip} always work?
              </button>
            )}
          </form>
          {model && current && (
            <RepairBars model={model} residual={current.residual} reference={4 * a * b} />
          )}
          <div aria-live="polite">
            {repair?.status === 'error' && <p className="error">{repair.message}</p>}
            {current && repair?.status === 'different' && (
              <div className="patch-result">
                <h4>
                  {current.residual === 0n
                    ? 'It works here. Does it always?'
                    : 'The repair misses at x = ' + x}
                </h4>
                <p>
                  At x = {x}, left = {signed(current.left)} and repaired right ={' '}
                  {signed(current.right)}.
                </p>
                {current.residual !== 0n ? (
                  <p>
                    Left − repaired right = <b>{signed(current.residual)}</b>.{' '}
                    {current.residual < 0n
                      ? 'Overcount by ' + -current.residual
                      : 'Short by ' + current.residual}
                    .
                  </p>
                ) : (
                  <button
                    className="challenge"
                    onClick={() => {
                      section.current?.focus({ preventScroll: true })
                      section.current?.scrollIntoView({ block: 'start' })
                      change(Number(repair.witness.x), true)
                    }}
                  >
                    Test x = {String(repair.witness.x)} <ArrowRight size={17} />
                  </button>
                )}
                <p>Which part of your repair should change when x changes?</p>
              </div>
            )}
            {verified && (
              <div className="patch-result success">
                <h4>
                  <CheckCircle2 size={19} />
                  Verified for every real x
                </h4>
                <p>
                  <b>
                    <Formula>{sum + ' = ' + term(a * a) + '² + ' + term(2 * a * b) + ' + ' + b * b}</Formula>
                  </b>
                </p>
                <p>
                  Both sides have coefficients [{b * b}, {2 * a * b}, {a * a}] from constant to x².
                  Why does {term(a * b)} appear twice?
                </p>
                <button className="challenge" onClick={practice}>
                  Try a fresh question <ArrowRight size={17} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="area-footer">
        <a href="#trial">Back to the original trial</a>
        <label>
          <input type="checkbox" checked={reduce} onChange={(e) => setReduce(e.target.checked)} />{' '}
          Reduce motion
        </label>
      </div>
    </section>
  )
}
