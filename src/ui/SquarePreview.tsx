import { ArrowRight } from 'lucide-react'
import { areas, type Lesson } from '../lessons/square.js'

// Both drawings use the same ruler. The corner of side b stays fixed while
// the variable length grows leftwards and downwards, as in the full model.
export function SquarePreview({ lesson, x, showTwo }: { lesson: Lesson; x: number | null; showTwo: () => void }) {
  const live = x !== null && x > 0 && x <= 10
  const next = live ? x : 2
  const model = areas(lesson, next)!
  const scale = 88 / Math.max(model.side, 2 * lesson.a + lesson.b)
  const h = lesson.b * scale
  const w = model.width * scale
  return (
    <section className="card preview-square">
      <h2>{live ? 'Find the missing ' + 2 * model.strip : 'What changes at x = 2?'}</h2>
      <svg viewBox="0 0 272 130" aria-hidden="true">
        <defs>
          <pattern id="preview-gold" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
            <rect width="7" height="7" fill="#fff0bd" />
            <path d="M0 0V7" stroke="#efb646" strokeWidth="2" />
          </pattern>
        </defs>
        <g fill="#cce4ff" stroke="currentColor" strokeWidth="1.6">
          <rect x={64-h/2} y={52-h/2} width={h} height={h} />
          <g transform={`translate(${207+(w-h)/2} ${52+(h-w)/2})`}>
            <rect x={-w} width={w} height={w} />
            <rect y={-h} width={h} height={h} />
            <rect x={-w} y={-h} width={w} height={h} fill="url(#preview-gold)" />
            <rect width={h} height={w} fill="url(#preview-gold)" />
          </g>
        </g>
        <path d="M110 53 Q131 40 154 52 M146 41 L155 52 L142 55"
          fill="none" stroke="#6843cd" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <text x="64" y="121">x = 0</text>
        <text x="207" y="121">x = {next}</text>
      </svg>
      <p>{live ? 'The gold strips make up the gap.' : 'At zero the gold strips disappear. Try x = 2 to reveal them.'}</p>
      <a className="explore" href="#square" onClick={() => { if (!live) showTwo() }}>
        Explore the square <ArrowRight size={17} />
      </a>
    </section>
  )
}
