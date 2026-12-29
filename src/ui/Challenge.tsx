import { useLayoutEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, CheckCircle2, FlaskConical } from 'lucide-react'
import { challenge, levels, setSize, testValue, verifyRepair, type RepairMode } from '../lessons/challenge.js'
import { combine } from '../math/polynomial.js'
import { Formula } from './Formula.js'
import './challenge.css'

type Sample = NonNullable<ReturnType<typeof testValue>>
type Phase = 'predict' | 'test' | 'explain' | 'repair' | 'proof'

export function Challenge({ back }: { back: () => void }) {
  const [index, setIndex] = useState(0)
  return (
    <div className="claim-lab">
      <div className="intro">
        <div>
          <h1 id="claim-title" tabIndex={-1}>Counterexample <span>challenge</span></h1>
          <p>Can you break the claim, or does it hold for every real x?</p>
        </div>
      </div>
      <div className="path-nav">
        <button className="path-button" onClick={back}><ArrowLeft size={16} /> Back to practice</button>
      </div>
      <Round key={index} index={index} next={() => {
        setIndex(index + 1)
        window.scrollTo(0, 0)
        document.getElementById('claim-title')?.focus({ preventScroll: true })
      }} />
    </div>
  )
}

function Round({ index, next }: { index: number; next: () => void }) {
  const [q] = useState(() => challenge(index))
  const [phase, setPhase] = useState<Phase>('predict')
  const [prediction, setPrediction] = useState('')
  const [raw, setRaw] = useState('')
  const [trials, setTrials] = useState<Sample[]>([])
  const [message, setMessage] = useState('')
  const [why, setWhy] = useState('')
  const [mode, setMode] = useState<RepairMode>('replace')
  const [draft, setDraft] = useState('')
  const [proof, setProof] = useState(q.right.coefficients)
  const witness = trials.find(t => t.left !== t.right)
  const finished = phase === 'proof'
  const repaired = q.identity ? q.right.source : mode === 'add' ? q.right.source + ' + (' + draft + ')' : draft

  useLayoutEffect(() => {
    if (phase !== 'predict') document.getElementById('claim-step')?.focus()
  }, [phase])

  function move(to: Phase) {
    setMessage('')
    setPhase(to)
  }

  function test(input: string) {
    const sample = testValue(q, input)
    if (!sample) return setMessage('Choose an integer from −20 to 20.')
    setRaw(input)
    setTrials([sample, ...trials.filter(t => t.x !== sample.x)])
    setMessage(sample.left === sample.right
      ? 'They match here. One match cannot prove an identity.'
      : 'This counterexample disproves the claim.')
  }

  function verify() {
    const result = verifyRepair(q, mode, draft)
    if (result.status !== 'verified') return setMessage(result.message)
    setProof(mode === 'add'
      ? combine(q.right.coefficients, result.expression.coefficients, '+')
      : result.expression.coefficients)
    move('proof')
  }

  return (
    <div className="layout">
      <section className="card task">
        <div className="paper">
          <p>Claim {q.position + 1} of {setSize} · {levels[q.level]}</p>
          <strong><Formula>{q.left.source}</Formula> <span>=</span> <Formula>{q.right.source}</Formula></strong>
        </div>
        <div className="claim-work">
          <h2 id="claim-step" tabIndex={-1}>{{
            predict: 'Make a prediction', test: 'Look for a counterexample',
            explain: witness ? 'Explain the mistake' : 'Defend the identity',
            repair: 'Repair the right side', proof: 'Verified for every real x',
          }[phase]}</h2>
          {phase === 'predict' && (
            <div className="predict-row">
              {['Always true', 'Not always true'].map(choice => (
                <button className="challenge" key={choice} onClick={() => {
                  setPrediction(choice)
                  move('test')
                }}>{choice}</button>
              ))}
            </div>
          )}
          {phase === 'test' && (
            <>
              <p>Pick a point or enter any integer from −20 to 20. One mismatch is enough.</p>
              <div className="sample-line">
                {[-3,-2,-1,0,1,2,3,4,5].map(n => {
                  const t = trials.find(s => s.x === BigInt(n))
                  const mark = !t ? '' : t.left === t.right ? '=' : '≠'
                  return <button key={n} data-mark={mark} aria-label={'Test x = ' + n + (mark ? ' ' + mark : '')}
                    onClick={() => test(String(n))}>{n}<span>{mark}</span></button>
                })}
              </div>
              <form className="sample-input" onSubmit={e => { e.preventDefault(); test(raw) }}>
                <label>Choose x
                  <input autoComplete="off" value={raw} onChange={e => {setRaw(e.target.value); setMessage('')}} />
                </label>
                <button className="challenge">Test value</button>
              </form>
              {trials[0] && (
                <div className="sample-result" aria-live="polite">
                  At x = {String(trials[0].x)}<br />
                  <strong>{String(trials[0].left)} {trials[0].left === trials[0].right ? '=' : '≠'} {String(trials[0].right)}</strong>
                </div>
              )}
              {trials.length > 0 && (
                <button className="primary" onClick={() => {
                  if (witness || q.identity) move('explain')
                  else setMessage('The coefficients differ. Keep searching for a mismatch. Try another integer from 0 to 4.')
                }}>{witness ? 'Use counterexample' : 'Defend as an identity'} <ArrowRight size={16} /></button>
              )}
            </>
          )}
          {phase === 'explain' && (
            <form onSubmit={e => { e.preventDefault(); if (why.trim()) move(witness ? 'repair' : 'proof') }}>
              <label>{witness ? 'Which operation went wrong, and how does it explain the gap?' : 'Which algebraic steps make the two sides equal for every x?'}
                <textarea rows={4} autoComplete="off" required value={why} onChange={e => setWhy(e.target.value)} />
              </label>
              <p>Your explanation stays here for self-review. Compare it with the proof afterward.</p>
              <button className="primary" disabled={!why.trim()}>{witness ? 'Continue to repair' : 'Verify identity'}</button>
            </form>
          )}
          {phase === 'repair' && (
            <form onSubmit={e => { e.preventDefault(); verify() }}>
              <div className="predict-row">
                {(['replace','add'] as const).map(option => (
                  <button className="challenge" type="button" key={option} aria-pressed={mode === option}
                    onClick={() => {
                      if (mode !== option) { setMode(option); setDraft(''); setMessage('') }
                    }}>{option === 'add' ? 'Add a term' : 'Replace the right side'}</button>
                ))}
              </div>
              <label>{mode === 'add' ? 'What would you add to ' + q.right.source + '?' : 'Rewrite the left side in a different form'}
                <input autoComplete="off" spellCheck={false} required maxLength={120} value={draft}
                  onChange={e => { setDraft(e.target.value); setMessage('') }} />
              </label>
              <button className="primary" disabled={!draft.trim()}>Verify repair</button>
            </form>
          )}
          <p role="status">{message}</p>
          {finished && (
            <>
              <div className="patch-result success">
                <h4><CheckCircle2 size={18} /> {q.identity ? 'The original claim holds.' : 'Your repair holds.'}</h4>
                <p>{q.left.source} = {repaired}</p>
              </div>
              <table>
                <caption>Coefficients after expansion</caption>
                <thead><tr><th>Term</th><th>Left</th><th>{q.identity ? 'Right' : 'Repaired'}</th></tr></thead>
                <tbody>{proof.map((value,i) => (
                  <tr key={i}><th>{['1','x','x²','x³','x⁴'][i]}</th>
                    <td>{String(q.left.coefficients[i])}</td><td>{String(value)}</td></tr>
                ))}</tbody>
              </table>
              <p>The coefficient of every power agrees. Subtracting the two sides gives zero for every real x.</p>
              <h3>Compare your reasoning</h3>
              <p>{q.reason}</p>
              <button className="primary" onClick={next}>
                {q.position === setSize - 1 ? 'Start another set' : 'Next claim'} <ArrowRight size={16} />
              </button>
            </>
          )}
        </div>
      </section>
      <aside>
        <section className="card record">
          <h2><FlaskConical size={20} /> Evidence</h2>
          <p>{prediction ? 'Prediction · ' + prediction : 'Predict first, then test the claim.'}</p>
          {trials.map(t => (
            <div className="trial-note" key={String(t.x)}>
              <b>x = {String(t.x)}</b>
              <span>{String(t.left)} {t.left === t.right ? '=' : '≠'} {String(t.right)}</span>
            </div>
          ))}
          {witness && <p>At x = {String(witness.x)}, left − right = {String(witness.left - witness.right)}.</p>}
          {finished && <div className="model-answer"><b>Your explanation · ungraded</b><p>{why}</p></div>}
        </section>
      </aside>
    </div>
  )
}
