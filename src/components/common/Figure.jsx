import { useState } from 'react'
import Sparkline from './Sparkline'
import { getSeries, getDelta } from '../../engine/history'

// Clicking any Figure opens a drill-down modal with up to 104 weeks (2 years) of
// history instead of the 12-point sparkline — pass `history` + `field` (matching
// the engine/history.js field name) rather than pre-sliced series/delta so the
// modal can independently pull a much longer series on demand.
export default function Figure({
  label,
  value,
  unit = '',
  history = [],
  field = null,
  goodDirection = 'up'
}) {
  const [open, setOpen] = useState(false)
  const series = field ? getSeries(history, field, 12) : []
  const delta = field ? getDelta(history, field, 4) : 0

  let deltaColor = '#9ca3af' // grey
  let deltaSymbol = ''

  if (delta > 0) {
    deltaSymbol = '▲'
    deltaColor = goodDirection === 'up' ? '#639922' : '#E24B4A'
  } else if (delta < 0) {
    deltaSymbol = '▼'
    deltaColor = goodDirection === 'down' ? '#639922' : '#E24B4A'
  }

  return (
    <>
      <button
        type="button"
        onClick={() => field && setOpen(true)}
        className="bg-white rounded p-3 border border-surface-secondary text-left w-full"
      >
        <p className="text-xs text-gray-500 mb-1">{label}</p>
        <p className="text-lg font-semibold mb-2">
          {value.toFixed(1)}{unit}
        </p>
        {delta !== 0 && (
          <div className="text-xs mb-2" style={{ color: deltaColor }}>
            {deltaSymbol} {Math.abs(delta).toFixed(1)}
          </div>
        )}
        {delta === 0 && (
          <div className="text-xs mb-2 text-gray-400">—</div>
        )}
        <Sparkline data={series} goodDirection={goodDirection} />
      </button>

      {open && field && (
        <ChartModal
          label={label}
          unit={unit}
          history={history}
          field={field}
          goodDirection={goodDirection}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  )
}

function ChartModal({ label, unit, history, field, goodDirection, onClose }) {
  const fullSeries = getSeries(history, field, 104)
  const has = fullSeries.length > 0
  const min = has ? Math.min(...fullSeries) : 0
  const max = has ? Math.max(...fullSeries) : 0
  const current = has ? fullSeries[fullSeries.length - 1] : 0

  return (
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg p-4 w-full max-w-md"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-start mb-3">
          <div>
            <p className="text-sm font-semibold">{label}</p>
            <p className="text-xs text-gray-400">
              Last {fullSeries.length} week{fullSeries.length === 1 ? '' : 's'}
            </p>
          </div>
          <button onClick={onClose} className="text-gray-400 text-sm px-2">✕</button>
        </div>

        {has ? (
          <>
            <Sparkline data={fullSeries} goodDirection={goodDirection} width={400} height={120} />
            <div className="flex justify-between text-xs text-gray-500 mt-2">
              <span>Min: {min.toFixed(1)}{unit}</span>
              <span className="font-semibold text-gray-700">Now: {current.toFixed(1)}{unit}</span>
              <span>Max: {max.toFixed(1)}{unit}</span>
            </div>
          </>
        ) : (
          <p className="text-xs text-gray-400">Not enough history yet — keep playing to build up a trend.</p>
        )}
      </div>
    </div>
  )
}
