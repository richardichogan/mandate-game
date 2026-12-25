import { useGameStore } from '../../store/gameStore'
import { POLICY_AREAS } from '../../data/policies'
import { MANIFESTO_TEMPLATES } from '../../data/manifesto'
import { PARTIES } from '../../data/parties'

// Political spectrum strip: 0 = left, 100 = right. Shows the player's own party
// (G.ideology) alongside the real establishment parties (PARTIES.js leanIdeology)
// and, once known, the sitting government's party — so "where does this manifesto
// sit" has a visual answer, not just a number buried in stats.
function SpectrumStrip({ G }) {
  const playerIdeology = G.ideology ?? 50
  const govParty = PARTIES.find((p) => p.id === G.governmentPartyId) ?? null
  const markers = [
    ...PARTIES.map((p) => ({ key: p.id, label: p.shortName, pos: p.leanIdeology, color: p.color })),
    { key: 'player', label: G.party ?? 'You', pos: playerIdeology, color: '#185FA5', isPlayer: true }
  ]

  return (
    <div className="bg-white rounded p-3 border border-surface-secondary">
      <p className="text-xs font-semibold mb-3">Political Spectrum</p>
      <div className="relative h-8 mx-2">
        <div
          className="absolute top-1/2 left-0 right-0 h-1.5 rounded"
          style={{ background: 'linear-gradient(to right, #E4003B, #9b59b6, #0087DC)', transform: 'translateY(-50%)' }}
        />
        {markers.map((m) => (
          <div
            key={m.key}
            className="absolute top-1/2 flex flex-col items-center"
            style={{ left: `${m.pos}%`, transform: 'translate(-50%, -50%)' }}
          >
            <div
              className="rounded-full border-2 border-white shadow"
              style={{
                width: m.isPlayer ? 16 : 10,
                height: m.isPlayer ? 16 : 10,
                background: m.color
              }}
            />
          </div>
        ))}
      </div>
      <div className="flex justify-between text-[10px] text-gray-400 mt-1">
        <span>Left</span>
        <span>Centre</span>
        <span>Right</span>
      </div>
      <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2">
        {markers.map((m) => (
          <span key={m.key} className="text-[10px] flex items-center gap-1">
            <span className="inline-block w-2 h-2 rounded-full" style={{ background: m.color }} />
            {m.label}{m.isPlayer ? ' (you)' : ''}{govParty && m.key === govParty.id ? ' (govt)' : ''}
          </span>
        ))}
      </div>
    </div>
  )
}

export default function ManifestoTab() {
  const G = useGameStore((s) => s.G)
  if (!G) return null

  const committedAreas = POLICY_AREAS.filter((area) => G.policies[area.id])

  const buildText = () => {
    let text = `${G.party} — Manifesto ${G.date.year}\n\n`
    committedAreas.forEach((area) => {
      const stanceId = G.policies[area.id]
      if (G.inPower) {
        const stance = area.govStances.find((s) => s.id === stanceId)
        text += `${area.label}\n${stance.desc} (£${stance.cost}bn/yr, ${stance.timeline})\n\n`
      } else {
        const stance = area.oppStances.find((s) => s.id === stanceId)
        text += `${area.label}\n${MANIFESTO_TEMPLATES[area.id](stance)}\n\n`
      }
    })
    return text
  }

  const handleCopy = () => {
    navigator.clipboard?.writeText(buildText())
  }

  return (
    <div className="p-3 space-y-3">
      <div className="flex justify-between items-center">
        <h2 className="text-sm font-semibold">{G.party} — Manifesto {G.date.year}</h2>
        <button onClick={handleCopy} className="text-xs px-2 py-1 rounded bg-brand text-white">
          Copy
        </button>
      </div>

      <SpectrumStrip G={G} />

      {committedAreas.length === 0 && (
        <p className="text-xs text-gray-400">No policies committed yet. Visit the Policy tab.</p>
      )}

      <div className="space-y-3">
        {committedAreas.map((area) => {
          const stanceId = G.policies[area.id]
          if (G.inPower) {
            const stance = area.govStances.find((s) => s.id === stanceId)
            return (
              <div key={area.id} className="bg-white rounded p-3 border border-surface-secondary">
                <h3 className="text-xs font-semibold mb-1">{area.label}</h3>
                <p className="text-xs text-gray-600">{stance.desc}</p>
                <p className="text-xs text-gray-400 mt-1">
                  £{stance.cost}bn/yr · {stance.risk} risk · {stance.timeline}
                </p>
              </div>
            )
          }
          const stance = area.oppStances.find((s) => s.id === stanceId)
          return (
            <div key={area.id} className="bg-white rounded p-3 border border-surface-secondary">
              <h3 className="text-xs font-semibold mb-1">{area.label}</h3>
              <p className="text-xs text-gray-600 leading-relaxed">{MANIFESTO_TEMPLATES[area.id](stance)}</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
