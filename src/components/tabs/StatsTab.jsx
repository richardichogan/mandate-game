import { useGameStore } from '../../store/gameStore'

function Bar({ label, value, color = 'bg-brand' }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs w-20 truncate">{label}</span>
      <div className="flex-1 h-2 bg-surface-secondary rounded">
        <div className={`h-2 rounded ${color}`} style={{ width: `${value}%` }} />
      </div>
      <span className="text-xs w-8 text-right">{value.toFixed(0)}</span>
    </div>
  )
}

export default function StatsTab() {
  const G = useGameStore((s) => s.G)
  if (!G) return null

  return (
    <div className="p-3 space-y-4">
      <div>
        <h3 className="text-xs font-semibold text-gray-500 mb-2">Leader Stats</h3>
        <div className="space-y-1.5">
          <Bar label="Charisma" value={G.stats.charisma} />
          <Bar label="Economics" value={G.stats.economics} />
          <Bar label="Media" value={G.stats.media} />
          <Bar label="Party" value={G.stats.party} />
          <Bar label="Vision" value={G.stats.vision} />
        </div>
      </div>

      <div>
        <h3 className="text-xs font-semibold text-gray-500 mb-2">Reputation</h3>
        <div className="space-y-1.5">
          <Bar label="Trust" value={G.trust} color="bg-success" />
          <Bar label="Competence" value={G.competence} color="bg-success" />
          <Bar label="Ideology" value={G.ideology} color="bg-warn" />
        </div>
      </div>

      <div>
        <h3 className="text-xs font-semibold text-gray-500 mb-2">Resources</h3>
        <p className="text-sm font-semibold">£{G.funds.toLocaleString()}</p>
        <p className="text-xs text-gray-400">Party funds</p>
      </div>

      <div>
        <h3 className="text-xs font-semibold text-gray-500 mb-2">Hansard</h3>
        <div className="space-y-1.5">
          {(G.hansard ?? []).length === 0 && (
            <p className="text-xs text-gray-400">No proceedings recorded yet.</p>
          )}
          {[...(G.hansard ?? [])].reverse().map((entry, idx) => (
            <div key={idx} className="text-xs border-b border-surface-secondary pb-1">
              <span className="text-gray-400">Wk{entry.week}, {entry.year} &middot; {entry.chamber}</span>
              <p>{entry.summary}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
