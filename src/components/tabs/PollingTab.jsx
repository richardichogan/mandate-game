import { useGameStore } from '../../store/gameStore'
import { PARTIES } from '../../data/parties'
import { PLAYER_PARTY_ID } from '../../engine/seats'
import { CONSTITUENCIES } from '../../data/constituencies'
import Sparkline from '../common/Sparkline'
import { getSeries } from '../../engine/history'

const BLOC_LABELS = {
  renters: 'Renters',
  homeowners: 'Homeowners',
  public_sector: 'Public Sector',
  business: 'Business',
  under30: 'Under 30s',
  rural: 'Rural'
}

function SeatRow({ label, value, color }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs w-24 truncate">{label}</span>
      <div className="flex-1 h-2 bg-surface-secondary rounded">
        <div className="h-2 rounded" style={{ width: `${(value / 650) * 100}%`, backgroundColor: color }} />
      </div>
      <span className="text-xs w-8 text-right">{value}</span>
    </div>
  )
}

export default function PollingTab() {
  const G = useGameStore((s) => s.G)
  const toggleTargetSeat = useGameStore((s) => s.toggleTargetSeat)
  if (!G) return null

  const partyColor = G.partyColor ?? '#185FA5'
  const partyMeta = (id) => PARTIES.find((p) => p.id === id)
  const targetSeatIds = G.targetSeatIds ?? []
  const heldSeatIds = new Set((G.mps ?? []).map((mp) => mp.constituencyId))
  // Genuinely contestable: marginal seats you don't already hold. Capped to a
  // manageable list rather than all 150 marginals — showing every marginal seat
  // would be unusable; this is "the seats actually worth fighting for".
  const targetable = CONSTITUENCIES.filter((s) => s.lean === 'marginal' && !heldSeatIds.has(s.id)).slice(0, 20)

  return (
    <div className="p-3 space-y-4">
      <div className="bg-white rounded p-3 border border-surface-secondary">
        <h3 className="text-xs font-semibold text-gray-500 mb-2">Headline Poll</h3>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs w-16">You</span>
          <div className="flex-1 h-3 bg-surface-secondary rounded">
            <div className="h-3 rounded" style={{ width: `${(G.polls / 55) * 100}%`, backgroundColor: partyColor }} />
          </div>
          <span className="text-xs w-10 text-right">{G.polls.toFixed(1)}%</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs w-16">Gov</span>
          <div className="flex-1 h-3 bg-surface-secondary rounded">
            <div className="h-3 bg-danger rounded" style={{ width: `${(G.govPolls / 55) * 100}%` }} />
          </div>
          <span className="text-xs w-10 text-right">{G.govPolls.toFixed(1)}%</span>
        </div>
        <p className="text-xs text-gray-400 mt-2 mb-1">Poll trend</p>
        <Sparkline data={getSeries(G.history ?? [], 'polls')} goodDirection="up" />
      </div>

      <div>
        <h3 className="text-xs font-semibold text-gray-500 mb-2">Bloc Breakdown</h3>
        <div className="space-y-1.5">
          {Object.entries(G.blocs).map(([key, value]) => (
            <div key={key} className="flex items-center gap-2">
              <span className="text-xs w-24 truncate">{BLOC_LABELS[key] ?? key}</span>
              <div className="flex-1 h-2 bg-surface-secondary rounded">
                <div className="h-2 bg-brand rounded" style={{ width: `${value}%` }} />
              </div>
              <span className="text-xs w-8 text-right">{value.toFixed(0)}</span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-xs font-semibold text-gray-500 mb-2">Parliamentary Seats (650 total)</h3>
        <p className="text-xs text-gray-400 mb-1">Sitting Parliament (actual)</p>
        <div className="space-y-1.5 mb-3">
          <SeatRow label="Your party" value={G.seatsActual?.[PLAYER_PARTY_ID] ?? 0} color={partyColor} />
          {Object.entries(G.seatsActual ?? {})
            .filter(([id]) => id !== PLAYER_PARTY_ID)
            .map(([id, count]) => (
              <SeatRow key={id} label={partyMeta(id)?.shortName ?? id} value={count} color={partyMeta(id)?.color ?? '#999'} />
            ))}
        </div>
        <p className="text-xs text-gray-400 mb-1">If an election were held today (projected)</p>
        <div className="space-y-1.5">
          <SeatRow label="Your party" value={G.seatsProjected?.[PLAYER_PARTY_ID] ?? 0} color={partyColor} />
          {Object.entries(G.seatsProjected ?? {})
            .filter(([id]) => id !== PLAYER_PARTY_ID)
            .map(([id, count]) => (
              <SeatRow key={id} label={partyMeta(id)?.shortName ?? id} value={count} color={partyMeta(id)?.color ?? '#999'} />
            ))}
        </div>
        <p className="text-xs text-gray-400 mt-2">Effective Commons size (excl. abstaining parties): {G.commonsEffectiveSize ?? 650}</p>
      </div>

      <div>
        <h3 className="text-xs font-semibold text-gray-500 mb-1">Target Seats ({targetSeatIds.length}/5)</h3>
        <p className="text-xs text-gray-400 mb-2">
          Concentrate campaign resources on up to 5 winnable marginal seats for a real, bounded boost to their projection.
        </p>
        <div className="flex flex-wrap gap-1.5">
          {targetable.map((seat) => {
            const isTargeted = targetSeatIds.includes(seat.id)
            const atCap = !isTargeted && targetSeatIds.length >= 5
            return (
              <button
                key={seat.id}
                disabled={atCap}
                onClick={() => toggleTargetSeat(seat.id)}
                className={`text-[11px] px-2 py-1 rounded border ${
                  isTargeted
                    ? 'bg-brand text-white border-brand'
                    : atCap
                      ? 'bg-surface-secondary text-gray-400 border-surface-secondary cursor-not-allowed'
                      : 'bg-white text-gray-600 border-surface-secondary'
                }`}
              >
                {seat.name}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
