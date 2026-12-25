export default function Sparkline({ data = [], goodDirection = 'up', width = 60, height = 18 }) {
  if (!data || data.length < 2) {
    return (
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} xmlns="http://www.w3.org/2000/svg">
        <rect width={width} height={height} fill="#f3f4f6" opacity="0.5" />
      </svg>
    )
  }

  const min = Math.min(...data)
  const max = Math.max(...data)
  const range = max - min || 1
  const pad = Math.min(2, height * 0.1)

  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width
    const y = height - ((v - min) / range) * (height - pad * 2) - pad
    return `${x},${y}`
  }).join(' ')

  const latest = data[data.length - 1] ?? 0
  const first = data[0] ?? 0
  let color = '#9ca3af' // grey for flat/equal

  if (latest > first) {
    color = goodDirection === 'up' ? '#639922' : '#E24B4A'
  } else if (latest < first) {
    color = goodDirection === 'down' ? '#639922' : '#E24B4A'
  }

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} xmlns="http://www.w3.org/2000/svg">
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth={width > 100 ? 2 : 1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
