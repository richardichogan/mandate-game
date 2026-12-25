import { useGameStore } from '../../store/gameStore'
import { RELATIONS } from '../../data/relations'

function deriveInitials(name) {
  if (!name) return ''
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return ''
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

export default function PeopleTab() {
  const G = useGameStore((s) => s.G)
  if (!G) return null

  return (
    <div className="p-3 space-y-4">
      {/* Player's own team */}
      <div>
        <h3 className="text-xs font-bold uppercase text-gray-600 mb-2">Your Team</h3>
        <div className="space-y-2">
          {RELATIONS.map((person) => {
            const value = G.relations[person.key] ?? 50
            return (
              <div key={person.key} className="bg-white rounded p-3 border border-surface-secondary flex items-center gap-3">
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                  style={{ background: person.bg, color: person.fg }}
                >
                  {person.initials}
                </div>
                <div className="flex-1">
                  <p className="text-xs font-semibold">{person.name}</p>
                  <p className="text-[10px] text-gray-400 mb-1">{person.role}</p>
                  <div className="h-1.5 bg-surface-secondary rounded">
                    <div className="h-1.5 bg-success rounded" style={{ width: `${value}%` }} />
                  </div>
                </div>
                <span className="text-xs w-8 text-right">{value.toFixed(0)}</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Shadow Cabinet section */}
      {(G.shadowCabinet ?? []).length > 0 && (
        <div>
          <h3 className="text-xs font-bold uppercase text-gray-600 mb-2">Your Shadow Cabinet</h3>
          <div className="space-y-2">
            {(G.shadowCabinet ?? []).map((minister) => {
              const initials = deriveInitials(minister.name)
              const committed = (G.policies ?? {})[minister.areaId]
              return (
                <div key={minister.id} className="bg-white rounded p-3 border border-surface-secondary flex items-center gap-3">
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                    style={{ background: '#378ADD', color: '#ffffff' }}
                  >
                    {initials}
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-semibold">{minister.name}</p>
                    <p className="text-[10px] text-gray-400 mb-1">
                      {minister.role}{!committed && ' · no pledge committed yet'}
                    </p>
                    <div className="h-1.5 bg-surface-secondary rounded">
                      <div className="h-1.5 rounded" style={{ background: '#378ADD', width: `${minister.approval}%` }} />
                    </div>
                  </div>
                  <span className="text-xs w-8 text-right">{minister.approval.toFixed(0)}</span>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Government cast section */}
      {(G.govCast ?? []).length > 0 && (
        <div>
          <h3 className="text-xs font-bold uppercase text-gray-600 mb-2">The Government</h3>
          <div className="space-y-2">
            {(G.govCast ?? []).map((minister) => {
              const initials = deriveInitials(minister.name)
              // Distinguish government ministers with a red-ish background
              const bg = '#8B0000'
              const fg = '#ffffff'
              return (
                <div key={minister.id} className="bg-white rounded p-3 border border-surface-secondary flex items-center gap-3">
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                    style={{ background: bg, color: fg }}
                  >
                    {initials}
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-semibold">{minister.name}</p>
                    <p className="text-[10px] text-gray-400 mb-1">
                      {minister.role} {minister.archetype && `(${minister.archetype})`}
                    </p>
                    <div className="h-1.5 bg-surface-secondary rounded">
                      <div className="h-1.5 rounded" style={{ background: '#8B0000', width: `${minister.approval}%` }} />
                    </div>
                  </div>
                  <span className="text-xs w-8 text-right">{minister.approval.toFixed(0)}</span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
