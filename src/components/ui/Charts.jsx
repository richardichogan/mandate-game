const path = (points) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('')

export function Spark({ data, good = 'up', width = 76, height = 26 }) {
  if (!data || data.length < 2) return <svg className="spark" width={width} height={height} aria-hidden="true"><path d={`M0 ${height / 2}H${width}`} stroke="var(--line)" strokeWidth="2" strokeDasharray="2 4" /></svg>
  const min = Math.min(...data)
  const range = Math.max(...data) - min || 1
  const pts = data.map((v, i) => [3 + (i / (data.length - 1)) * (width - 6), height - 4 - ((v - min) / range) * (height - 8)])
  const change = data[data.length - 1] - data[0]
  const color = Math.abs(change) < 0.02 * Math.abs(data[0] || 1) ? 'var(--muted)' : change > 0 === (good === 'up') ? 'var(--up)' : 'var(--down)'
  const [x, y] = pts[pts.length - 1]
  return (
    <svg className="spark" width={width} height={height} aria-hidden="true">
      <path d={path(pts)} fill="none" stroke={color} strokeWidth="1.75" strokeLinejoin="round" />
      <circle cx={x} cy={y} r="2.5" fill={color} />
    </svg>
  )
}

function niceTicks(lo, hi) {
  const rough = (hi - lo) / 3
  const mag = 10 ** Math.floor(Math.log10(rough))
  const step = [1, 2, 5, 10].map((m) => m * mag).find((x) => x >= rough)
  const ticks = []
  for (let t = Math.floor(lo / step) * step; t < hi + step; t += step) ticks.push(Number(t.toFixed(6)))
  return ticks
}

// One axis, direct labels, up to two years of weekly readings.
export function TrendChart({ series, unit = '', height = 170 }) {
  const n = Math.max(...series.map((s) => s.data.length))
  if (n < 2) return <p className="empty">The trend appears once a few weeks have passed.</p>
  const W = 420
  const all = series.flatMap((s) => s.data)
  const spread = Math.max(...all) - Math.min(...all) || Math.abs(all[0]) * 0.1 || 1
  const ticks = niceTicks(Math.min(...all) - spread * 0.08, Math.max(...all) + spread * 0.08)
  const lo = ticks[0]
  const hi = ticks[ticks.length - 1]
  const X = (i) => 40 + (i / (n - 1)) * (W - 116)
  const Y = (v) => height - 24 - ((v - lo) / (hi - lo)) * (height - 38)
  const digits = ticks[1] - ticks[0] < 1 ? 1 : 0
  const ends = series.map((s) => Y(s.data[s.data.length - 1]))
  if (ends.length === 2 && Math.abs(ends[0] - ends[1]) < 15) {
    const mid = (ends[0] + ends[1]) / 2
    const first = ends[0] <= ends[1] ? -1 : 1
    ends[0] = mid + first * 7.5
    ends[1] = mid - first * 7.5
  }
  return (
    <svg className="trend" viewBox={`0 0 ${W} ${height}`} role="img" aria-label={series.map((s) => `${s.label}: ${s.data[s.data.length - 1].toFixed(1)}${unit}`).join(', ')}>
      {ticks.map((t) => (
        <g key={t}>
          <path d={`M40 ${Y(t)}H${W - 76}`} stroke="var(--line)" />
          <text x="34" y={Y(t) + 4} textAnchor="end">{t.toFixed(digits)}</text>
        </g>
      ))}
      <text x="40" y={height - 5}>{n - 1} weeks ago</text>
      <text x={W - 76} y={height - 5} textAnchor="end">Last week</text>
      {series.map((s, k) => (
        <g key={s.label}>
          <path d={path(s.data.map((v, i) => [X(i + n - s.data.length), Y(v)]))} fill="none" stroke={s.color} strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx={X(n - 1)} cy={Y(s.data[s.data.length - 1])} r="4" fill={s.color} />
          <text className="end" x={W - 68} y={ends[k] + 4}>{s.short ? `${s.short} ` : ''}{s.data[s.data.length - 1].toFixed(1)}</text>
        </g>
      ))}
    </svg>
  )
}
