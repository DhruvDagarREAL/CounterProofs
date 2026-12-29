import { useEffect, useRef, useState } from 'react'
import { Check, CheckCircle2, EqualNot, Pause, Play, ArrowRight, RotateCcw } from 'lucide-react'
import { labs, readings, topics, type Lab, type Topic } from '../lessons/topics.js'
import { Plot } from './Plots.js'
import mascot from './mascot.svg'

type Props = { topic: Lab; go: (topic: Topic) => void; reduced: boolean }

// Every frame samples the same input grid as the slider. Pause and manual edits cancel playback.
function useSweep(topic: Lab, reduced: boolean) {
  const { min, max, step, start } = labs[topic]
  const [value, setValue] = useState(start)
  const [sweep, setSweep] = useState<{
    from: number
    to: number
    ms: number
    auto: boolean
  } | null>(null)
  const playing = !!sweep?.auto
  function move(t: number) {
    setSweep(null)
    setValue(t)
  }
  function seek(t: number) {
    if (reduced || value === t) move(t)
    else setSweep({ from: value, to: t, ms: 500, auto: false })
  }
  function play() {
    if (playing) {
      setSweep(null)
      return
    }
    const from = value >= max ? min : value
    setSweep({ from, to: max, ms: (8000 * (max - from)) / (max - min), auto: true })
  }
  useEffect(() => {
    if (!sweep) return
    if (reduced) {
      setSweep(null)
      return
    }
    const { from, to, ms, auto } = sweep
    const begin = performance.now()
    let frame = 0
    function tick(now: number) {
      const progress = Math.max(0, Math.min(1, (now - begin) / ms))
      const position =
        from + (to - from) * (auto ? progress : progress * progress * (3 - 2 * progress))
      setValue(Number((Math.round(position / step) * step).toFixed(1)))
      if (progress < 1) frame = requestAnimationFrame(tick)
      else setSweep(null)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [sweep, reduced, step])
  return { value, playing, move, play, seek, moving: !!sweep }
}

function ChoiceList({
  choices,
  selected,
  correct,
  choose,
}: {
  choices: string[]
  selected: number | null
  correct: number
  choose: (i: number) => void
}) {
  return (
    <div className="choices">
      {choices.map((choice, i) => (
        <button
          key={choice}
          aria-pressed={selected === i}
          className={selected === i ? (i === correct ? 'right-choice' : 'retry-choice') : ''}
          onClick={() => choose(i)}
        >
          <span>
            {selected === i && i === correct ? <Check size={16} /> : String.fromCharCode(65 + i)}
          </span>
          {choice}
        </button>
      ))}
    </div>
  )
}

export function TopicLab({ topic, go, reduced }: Props) {
  const lesson = labs[topic]
  const { variable, min, max, step, start, witness, stops, practice } = lesson
  const { value, playing, move, play, seek, moving } = useSweep(topic, reduced)
  const [repaired, setRepaired] = useState(false)
  const [choice, setChoice] = useState<number | null>(null)
  const [quiz, setQuiz] = useState(false)
  const [response, setResponse] = useState<number | null>(null)
  const [first, setFirst] = useState<number | null>(null)
  const good = choice === lesson.correct
  const angle = variable === 'θ'
  const label = (t: number) => String(t).replace('-', '−') + (angle ? '°' : '')
  const { left, right, same } = readings(topic, value, repaired)
  const rightRule = repaired ? lesson.choices[lesson.correct] : lesson.right
  const original = readings(topic, start)
  const next = topics[(topics.indexOf(topic) + 1) % topics.length]!
  const jump = same ? witness : start
  const work = useRef<HTMLDivElement>(null)
  function toggleQuiz() {
    move(value)
    setQuiz(!quiz)
    requestAnimationFrame(() => work.current?.focus())
  }
  return (
    <main className="lab" key={topic}>
      <div className="intro">
        <div>
          <h1>
            {lesson.title} <span>{lesson.accent}</span>
          </h1>
          <p>{lesson.intro}</p>
        </div>
        <img src={mascot} alt="" />
      </div>
      <div className="layout">
        <section className="card plot-card" aria-label={topic + ' experiment'}>
          <div className="lab-paper">
            <div className={'lab-claim' + (repaired ? ' repaired' : '')}>
              <b>{lesson.left}</b>
              <span>=</span>
              <b>{rightRule}</b>
            </div>
            <Plot topic={topic} t={value} repaired={repaired} />
            <div className="lab-values" aria-live={moving ? 'off' : 'polite'}>
              <div>
                <span>{lesson.left}</span>
                <strong>{left}</strong>
              </div>
              <b className={same ? '' : 'wrong'}>{same ? '=' : '≠'}</b>
              <div>
                <span>{rightRule}</span>
                <strong>{right}</strong>
              </div>
            </div>
            {topic !== 'Functions' && (
              <p className="rounding">
                Values rounded when needed{angle ? ' · Angles in degrees' : ''}
              </p>
            )}
          </div>
          <div className="scrub">
            <div className="timeline">
              {!reduced && (
                <button
                  className="play"
                  aria-label={playing ? 'Pause animation' : 'Play animation'}
                  onClick={play}
                >
                  {playing ? <Pause size={18} /> : <Play size={18} fill="currentColor" />}
                </button>
              )}
              <input
                aria-label={angle ? 'Angle in degrees' : variable + ' value'}
                aria-valuetext={label(value)}
                type="range"
                min={min}
                max={max}
                step={step}
                value={value}
                onChange={(e) => move(Number(e.target.value))}
                onPointerDown={() => move(value)}
              />
              <strong>
                {variable} = {label(value)}
              </strong>
            </div>
            <div className="stops">
              {stops.map((t) => (
                <button key={t} aria-pressed={value === t} onClick={() => seek(t)}>
                  {label(t)}
                </button>
              ))}
            </div>
            {good && (
              <button
                className="overlay"
                aria-pressed={repaired}
                onClick={() => setRepaired(!repaired)}
              >
                {repaired ? 'Show original claim' : 'Overlay repaired rule'}
              </button>
            )}
          </div>
        </section>
        <aside>
          <section className="card compare-trial">
            {repaired ? (
              <>
                <h2>
                  <CheckCircle2 size={23} />
                  Rule repaired
                </h2>
                <p>Both paths now overlap. Move the slider to compare the values.</p>
                <button onClick={() => seek(value === witness ? start : witness)}>
                  Test another value <ArrowRight size={16} />
                </button>
              </>
            ) : (
              <>
                <h2>
                  {same ? <CheckCircle2 size={23} /> : <EqualNot size={23} />}
                  {same ? 'They match here' : 'You broke the rule'}
                </h2>
                <p>
                  At {variable} = {label(same ? value : start)}, both sides give{' '}
                  {same ? left : original.left}.{' '}
                  {same ? 'Does that settle it?' : 'One mismatch disproves the claim.'}
                </p>
                <button onClick={() => seek(jump)}>
                  {same ? 'Try' : 'Back to'} {variable} = {label(jump)} <ArrowRight size={16} />
                </button>
              </>
            )}
          </section>
          <div className="card repair-lab" ref={work} tabIndex={-1}>
            {quiz ? (
              <>
                <h2>Try it yourself</h2>
                <p>{practice.prompt}</p>
                <ChoiceList
                  choices={practice.choices}
                  selected={response}
                  correct={practice.answer}
                  choose={(i) => {
                    setFirst(first ?? i)
                    setResponse(i)
                  }}
                />
                <div aria-live="polite">
                  {response !== null && (
                    <div className={'lab-result ' + (response === practice.answer ? 'ok' : '')}>
                      <b>{response === practice.answer ? 'Correct!' : 'Try again.'}</b>{' '}
                      {response === practice.answer
                        ? practice.reason
                        : 'Review the repaired rule and test another answer.'}
                      <small>First answer · {practice.choices[first!]}</small>
                    </div>
                  )}
                </div>
                {response === practice.answer && (
                  <button className="challenge" onClick={() => go(next)}>
                    Next · {next}
                    <ArrowRight size={16} />
                  </button>
                )}
                <button className="hint" onClick={toggleQuiz}>
                  <RotateCcw size={15} />
                  Review the rule
                </button>
              </>
            ) : (
              <>
                <h2>Repair the rule</h2>
                <p>{lesson.question}</p>
                <ChoiceList
                  choices={lesson.choices}
                  selected={choice}
                  correct={lesson.correct}
                  choose={(i) => {
                    move(value)
                    setChoice(i)
                    setRepaired(i === lesson.correct)
                  }}
                />
                <div aria-live="polite">
                  {choice !== null && (
                    <div className={'lab-result ' + (good ? 'ok' : '')}>
                      <b>{good ? 'That works.' : 'Check this choice.'}</b>{' '}
                      {good ? lesson.proof : lesson.hints[choice]}
                      {good && (
                        <button className="challenge" onClick={toggleQuiz}>
                          Try a new question
                          <ArrowRight size={16} />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </aside>
      </div>
    </main>
  )
}
