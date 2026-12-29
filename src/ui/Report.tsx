import { ArrowLeft, ArrowRight, CheckCircle2, Download, ScanSearch, Target } from 'lucide-react'
import { topics, type Summary, type Recommendation } from '../lessons/report.js'
import type { Skill } from '../lessons/adaptive.js'
import './report.css'

const labels: Record<Skill, string> = {
  cross: 'Missing cross terms', sign: 'Sign changes', distribution: 'Incomplete distribution',
  exponent: 'Exponent rules', squares: 'Difference of squares', factor: 'Factor mismatch',
  collect: 'Uncollected like terms', partial: 'Unfinished expansion',
}

function download(summary: Summary, suggested: Recommendation) {
  const file = new Blob([JSON.stringify({ ...summary, suggested }, null, 2)], { type: 'application/json' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = 'counterproof-session.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

function Bar({ title, data }: { title: string; data: { correct: number; total: number } }) {
  return (
    <div className="score-row">
      <div><span>{title}</span><b>{data.total ? data.correct + ' of ' + data.total : 'No attempts'}</b></div>
      <div className="score-track" aria-hidden="true">
        <div style={{ width: (data.total ? 100 * data.correct / data.total : 0) + '%' }} />
      </div>
    </div>
  )
}

type Props = {
  summary: Summary
  suggested: Recommendation
  back: () => void
  go: () => void
}

export function Report({ summary, suggested, back, go }: Props) {
  const { problems, solved, firstCorrect, first, submissions, patterns, practiceQueue, adaptive } = summary
  const resume = suggested.action === 'resume'
  const task = suggested.transfer ? 'transfer problem' : 'investigation'
  return (
    <div className="learning-report">
      <div className="report-tools">
        <button onClick={back}><ArrowLeft size={17} /> Back to practice</button>
        <button disabled={!problems} onClick={() => download(summary, suggested)}>
          <Download size={17} /> Export anonymous JSON
        </button>
      </div>
      <h1 tabIndex={-1} id="report-title">Learning <span>report</span></h1>
      <p>Algebra practice · This session only</p>
      <div className="card report-strip">
        <div><strong>{problems ? solved + ' of ' + problems : '—'}</strong>Problems solved</div>
        <div><strong>{problems ? firstCorrect + ' of ' + problems : '—'}</strong>Correct on first try</div>
        <div><strong>{adaptive.transfers}</strong>Transfers completed</div>
      </div>
      <div className="report-grid">
        <div>
          <section className="card">
            <h2><ScanSearch size={21} /> Patterns in your work</h2>
            {!patterns.length ? (
              <p>{problems ? 'No specific pattern detected so far.' : 'Submit a practice answer to see feedback here. You can return to this report after each try.'}</p>
            ) : (
              <>
                <p>These are possible explanations. A repair means you later gave a correct answer to the same problem.</p>
                {patterns.map(row => (
                  <div className="pattern-row" key={row.skill}>
                    <b>{labels[row.skill]}</b>
                    <span>{row.occurrences} {row.occurrences === 1 ? 'detection' : 'detections'}</span>
                    <div>
                      {row.repairedProblems > 0 && <span className="repaired"><CheckCircle2 size={15} />Repaired on {row.repairedProblems} {row.repairedProblems === 1 ? 'problem' : 'problems'}</span>}
                      {row.openProblems > 0 && <span className="open-pattern">Still open on {row.openProblems}</span>}
                    </div>
                  </div>
                ))}
              </>
            )}
          </section>
          <section className="card">
            <h2>First answers</h2>
            <p>Correct answers out of problems attempted, including unfinished work.</p>
            <Bar title="Independent" data={first.independent} />
            <Bar title="With a hint" data={first.assisted} />
            <Bar title="Guided" data={first.guided} />
            <Bar title="Review" data={first.review} />
            <p>Independent means no hint or model before the first answer. Guided tasks and adaptive reviews are counted separately.</p>
            <h3>All answers, including retries</h3>
            <Bar title="Without hints" data={submissions.withoutHints} />
            <Bar title="With hints or a model" data={submissions.withHints} />
          </section>
        </div>
        <div>
          <section className="card recommendation">
            <h2><Target size={21} /> Next experiment</h2>
            <h3>{topics[suggested.skill]}</h3>
            <p>{resume ? 'Pick up where you left off.' : suggested.transfer
              ? 'Try the idea again with a different expression and no worked example.'
              : practiceQueue.length ? 'Revisit this idea with a new comparison.' : 'Predict a match, then test two values and explain the gap.'}</p>
            <button className="primary" onClick={go}>{resume ? 'Resume' : 'Start'} {task} <ArrowRight size={16} /></button>
          </section>
          <section className="card">
            <h2>Practice queue</h2>
            {practiceQueue.length ? (
              <>
                <p>These topics are due for another try, even if you already corrected the original answer.</p>
                <ul>{practiceQueue.map(skill => <li key={skill}>{topics[skill]}</li>)}</ul>
              </>
            ) : <p>No topics queued for extra practice.</p>}
            <div className="level-note">
              Adaptive level {adaptive.level} of 3<br />
              Investigations completed · {adaptive.investigations}
            </div>
          </section>
        </div>
      </div>
      <p className="report-foot">Includes main Practice tasks and adaptive problems. Optional mini-experiments are separate. The export contains counts, topic names and the next activity. Use Start fresh to clear this practice session.</p>
    </div>
  )
}
