import { useState } from 'react'
import { trial } from '../math/index.js'
import { grade } from '../lessons/practice.js'
import type { Diagnosis } from '../lessons/diagnosis.js'

export function Investigation({ data }: { data?: Diagnosis }) {
  if (!data) return null
  return <Experiment key={JSON.stringify(data.pair.map(e => e.source)) + data.target} data={data} />
}

function Experiment({ data }: { data: Diagnosis }) {
  const [x, setX] = useState(Number(data.witness.x))
  const [message, setMessage] = useState('')
  const [a, b] = data.pair
  const values = trial(a, b, BigInt(x))
  return (
    <section className="investigation">
      <strong>{data.evidence === 'form' ? 'Form check' : 'Possible pattern'} · {data.title}</strong>
      <p>{data.explanation} {data.correction}</p>
      <details>
        <summary>Test values and try a new problem</summary>
        <p>{data.evidence === 'form'
          ? 'Your expression is equivalent. Test this separate false claim.'
          : 'Test the two expressions. A single mismatch rules out an identity.'}</p>
        <label>
          Trial value x = {x}
          <input type="range" min="-5" max="5" value={x}
            onChange={e => setX(e.target.valueAsNumber)} />
        </label>
        <div className="trial-pair" aria-live="polite">
          <div>{a.source} → <b>{String(values.left)}</b></div>
          <div>{b.source} → <b>{String(values.right)}</b></div>
          {values.left === values.right ? 'They match here. Try another x.' : 'Counterexample found'}
        </div>
        <form onChange={() => setMessage('')} onSubmit={event => {
          event.preventDefault()
          const answer = String(new FormData(event.currentTarget).get('answer'))
          setMessage(grade(data.target, answer, data.task === 'Factor' ? 'factor' : 'expand').message)
        }}>
          <label>
            {data.task} {data.target}
            <input autoComplete="off" spellCheck={false} name="answer" required />
          </label>
          <button className="follow-up">Check follow-up</button>
          <p role="status">{message}</p>
        </form>
      </details>
    </section>
  )
}
