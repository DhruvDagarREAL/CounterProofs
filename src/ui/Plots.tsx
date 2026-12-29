import { memo } from 'react'
import { labs, radians, valuesAt, type Lab } from '../lessons/topics.js'

const solid = '#603ed2'
const dash = '#c45812'

function scaleFor(topic: Lab) {
  const fn = topic === 'Functions'
  const yMax = fn ? 16 : topic === 'Sine' ? 2 : 1
  const { min, max } = labs[topic]
  const left = fn ? 46 : 253,
    right = 550
  const x = (t: number) => left + ((t - min) / (max - min)) * (right - left)
  const y = (v: number) => (fn ? 231 - v * 12.5 : 134 - (v * 86) / yMax)
  return { fn, x, y, left, right, yMax }
}

const Curves = memo(function Curves({ topic, repaired }: { topic: Lab; repaired: boolean }) {
  const { fn, x, y, left, right, yMax } = scaleFor(topic)
  const { min, max } = labs[topic]
  const xs = fn ? [-3, -2, -1, 0, 1, 2, 3] : [0, 90, 180, 270, 360]
  const ys = fn ? [0, 4, 8, 12, 16] : [-yMax, 0, yMax]
  const d = (i: 0 | 1) =>
    Array.from({ length: 241 }, (_, j) => {
      const t = min + ((max - min) * j) / 240
      return (j ? 'L' : 'M') + x(t) + ' ' + y(valuesAt(topic, t, repaired)[i])
    }).join(' ')
  return (
    <>
      {xs.map((t) => (
        <g key={t}>
          <path d={`M${x(t)} 25V232`} stroke={t === 0 ? '#88849d' : '#d9d5eb'} />
          <text x={x(t)} y="254">
            {t}
            {fn ? '' : '°'}
          </text>
        </g>
      ))}
      {ys.map((v) => (
        <g key={v}>
          <path d={`M${left} ${y(v)}H${right}`} stroke={v === 0 ? '#88849d' : '#d9d5eb'} />
          <text x={left - 16} y={y(v) + 5}>
            {v}
          </text>
        </g>
      ))}
      <path d={d(0)} className="trace ink" stroke={solid} pathLength="1" />
      <path d={d(1)} className="trace alternate" stroke={dash} strokeDasharray="7 6" />
    </>
  )
})

function Tracker({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r="12" fill={color} opacity=".15" />
      <circle cx={x} cy={y} r="6.5" fill={color} stroke="white" strokeWidth="2" />
    </g>
  )
}

function Circle({ sine, t }: { sine: boolean; t: number }) {
  const angle = sine ? 2 * t : -t
  const px = (deg: number) => 86 * Math.cos(radians(deg))
  const py = (deg: number) => -86 * Math.sin(radians(deg))
  const x = px(angle),
    y = py(angle)
  return (
    <g transform="translate(111 134)">
      <circle r="86" fill="white" stroke="#aaa6c1" strokeWidth="1.8" />
      <path d="M-101 0H101M0 -101V101" stroke="#b0aec4" strokeWidth="1.4" />
      <text x="0" y="-109">
        {sine ? 'Height' : 'Horizontal position'}
      </text>
      <path d={`M0 0L${px(t)} ${py(t)}`} stroke="#577086" strokeWidth="2.5" strokeDasharray="4 4" />
      <path d={`M0 0L${x} ${y}`} stroke={solid} strokeWidth="2.5" />
      <path
        d={sine ? `M${x} ${y}H0` : `M${x} ${y}V${py(t)}`}
        stroke={solid}
        strokeDasharray="4 3"
        opacity=".7"
      />
      <path
        d={sine ? `M0 0V${y}` : `M0 0H${x}`}
        stroke={solid}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle cx={px(t)} cy={py(t)} r="5" fill="#577086" />
      <Tracker x={x} y={y} color={solid} />
      <text x="-53" y="118" className="subtle">
        θ
      </text>
      <path d="M-85 113h20" stroke="#577086" strokeWidth="2.5" strokeDasharray="4 3" />
      <text x="50" y="118" style={{ fill: solid }}>
        {sine ? '2θ' : '−θ'}
      </text>
      <path d="M8 113h21" stroke={solid} strokeWidth="3" />
    </g>
  )
}

function Distance({ t, repaired }: { t: number; repaired: boolean }) {
  const unit = 39,
    x = 105,
    base = 226,
    end = x + 3 * unit,
    top = base - t * unit
  return (
    <>
      {Array.from({ length: 6 }, (_, i) => (
        <g key={i}>
          <path
            d={`M${x} ${base - unit * i}h${unit * 5}M${x + unit * i} ${base}v-${5 * unit}`}
            stroke="#d7d3e7"
          />
          <text x={x - 20} y={base - unit * i + 4}>
            {i}
          </text>
          <text x={x + unit * i} y={base + 26}>
            {i}
          </text>
        </g>
      ))}
      <path d={`M${x} 14V${base}H325`} fill="none" stroke="#75738c" strokeWidth="1.7" />
      <path d={`M${x} ${base}H${end}V${top}Z`} fill="#e6ddff" />
      {t >= 0.4 && (
        <path d={`M${end - 12} ${base}v-12h12`} stroke="#534e70" strokeWidth="1.6" fill="none" />
      )}
      <path className="trace" stroke={solid} d={`M${x} ${base}L${end} ${top}`} />
      <path
        className="trace alternate"
        stroke={dash}
        strokeDasharray="7 6"
        d={`M${x} ${base}L${end} ${repaired ? top : base}V${top}`}
      />
      <Tracker x={x} y={base} color={solid} />
      <Tracker x={end} y={top} color={solid} />
      <text x={x - 20} y={base - 15}>
        A
      </text>
      <text x={end + 46} y={top - 8}>
        B (3, {t})
      </text>
      <g transform="translate(440 135)">
        <path d="M-55 -48h110m-110 96h110" stroke="#d2ccea" strokeWidth="2" />
        <text y="-64">Horizontal</text>
        <text y="-12" className="distance-value">
          3
        </text>
        <text y="31">Vertical</text>
        <text y="83" className="distance-value">
          {t}
        </text>
      </g>
    </>
  )
}

export function Plot({ topic, t, repaired }: { topic: Lab; t: number; repaired: boolean }) {
  const { fn, x, y } = scaleFor(topic)
  const [a, b] = valuesAt(topic, t, repaired)
  return (
    <svg
      className="plot"
      viewBox="0 0 580 274"
      role="img"
      aria-label={
        repaired
          ? 'The repaired and original left-side values coincide throughout the plot.'
          : topic === 'Geometry'
            ? `From A (0, 0) to B (3, ${t}). Straight line and two grid steps.`
            : fn
              ? `Parabolas with vertices at (−1, 0) and (0, 1). Selected input ${t}.`
              : `Unit circle at ${t} degrees and comparison curves. ${topic === 'Sine' ? 'Solid radius at twice the angle.' : 'Radii reflected across the horizontal axis.'}`
      }
    >
      {topic === 'Geometry' ? (
        <Distance t={t} repaired={repaired} />
      ) : (
        <>
          {!fn && <Circle sine={topic === 'Sine'} t={t} />}
          <Curves topic={topic} repaired={repaired} />
          <path d={`M${x(t)} 24V232`} stroke="#555066" strokeWidth="1.6" strokeDasharray="3 4" />
          <path d={`M${x(t)} ${y(a)}V${y(b)}`} stroke="#2c2844" strokeWidth="2" />
          <Tracker x={x(t)} y={y(b)} color={dash} />
          <Tracker x={x(t)} y={y(a)} color={solid} />
        </>
      )}
    </svg>
  )
}
