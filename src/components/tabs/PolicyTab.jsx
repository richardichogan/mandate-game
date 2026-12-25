import { useState } from 'react'
import { useGameStore } from '../../store/gameStore'
import { POLICY_AREAS } from '../../data/policies'
import { PROJECT_TEMPLATES } from '../../data/projects'

export default function PolicyTab() {
  const G = useGameStore((s) => s.G)
  const choosePolicy = useGameStore((s) => s.choosePolicy)
  const proposeProject = useGameStore((s) => s.proposeProject)
  const abandonProject = useGameStore((s) => s.abandonProject)
  const [openArea, setOpenArea] = useState(null)
  const [projectsOpen, setProjectsOpen] = useState(false)

  if (!G) return null

  return (
    <div className="p-3 space-y-3">
      <div className={`text-xs rounded p-2 font-semibold ${G.inPower ? 'bg-success/15 text-success' : 'bg-brand/15 text-brand'}`}>
        {G.inPower ? 'In Government — choose delivery plans' : 'In Opposition — choose manifesto stances'}
      </div>

      <div className="space-y-2">
        {POLICY_AREAS.map((area) => {
          const isOpen = openArea === area.id
          const stances = G.inPower ? area.govStances : area.oppStances
          const chosenId = G.policies[area.id]

          return (
            <div key={area.id} className="bg-white rounded-lg border border-surface-secondary overflow-hidden">
              <button
                onClick={() => setOpenArea(isOpen ? null : area.id)}
                className="w-full flex justify-between items-center px-3 py-2 text-left"
              >
                <span className="text-sm font-medium">{area.label}</span>
                <span className="text-xs text-gray-400">
                  {chosenId ? stances.find((s) => s.id === chosenId)?.name ?? 'Set' : 'Not set'}
                </span>
              </button>
              {isOpen && (
                <div className="px-3 pb-3 space-y-2">
                  {stances.map((stance) => (
                    <button
                      key={stance.id}
                      onClick={() => choosePolicy(area.id, stance.id)}
                      className={`w-full text-left text-xs p-2 rounded border ${
                        chosenId === stance.id ? 'border-brand bg-brand/10' : 'border-surface-secondary'
                      }`}
                    >
                      <p className="font-semibold">{stance.name}</p>
                      <p className="text-gray-500 mt-0.5">{stance.desc}</p>
                      {G.inPower ? (
                        <p className="text-gray-400 mt-1">
                          £{stance.cost}bn/yr · {stance.risk} risk · {stance.timeline}
                        </p>
                      ) : (
                        <p className="text-gray-400 mt-1">{stance.lean}</p>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>

      <div className="bg-white rounded-lg border border-surface-secondary overflow-hidden">
        <button
          onClick={() => setProjectsOpen(!projectsOpen)}
          className="w-full flex justify-between items-center px-3 py-2 text-left"
        >
          <span className="text-sm font-medium">National Projects</span>
          <span className="text-xs text-gray-400">
            {(G.projects ?? []).filter((p) => p.status === 'underway').length} underway
          </span>
        </button>
        {projectsOpen && (
          <div className="px-3 pb-3 space-y-3">
            {(G.projects ?? []).filter((p) => p.status === 'underway').length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-gray-500">Active</p>
                {(G.projects ?? [])
                  .filter((p) => p.status === 'underway')
                  .map((p) => {
                    const template = PROJECT_TEMPLATES.find((t) => t.id === p.templateId)
                    if (!template) return null
                    const totalWeeks = template.durationYears * 52
                    const pct = Math.min(100, (p.weeksElapsed / totalWeeks) * 100)
                    return (
                      <div key={p.id} className="text-xs p-2 rounded border border-surface-secondary space-y-1">
                        <p className="font-semibold">{template.name}</p>
                        <div className="flex-1 h-2 bg-surface-secondary rounded">
                          <div className="h-2 rounded bg-brand" style={{ width: `${pct}%` }} />
                        </div>
                        <p className="text-gray-400">
                          {p.weeksElapsed}/{totalWeeks} weeks · £{p.totalSpent.toFixed(1)}bn spent of £{template.totalCost}bn
                        </p>
                        <button
                          onClick={() => abandonProject(p.id)}
                          className="text-xs text-danger font-semibold mt-1"
                        >
                          Abandon project
                        </button>
                      </div>
                    )
                  })}
              </div>
            )}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-gray-500">Available</p>
              {PROJECT_TEMPLATES.filter(
                (t) => !(G.projects ?? []).some((p) => p.templateId === t.id && p.status === 'underway')
              ).map((t) => (
                <div key={t.id} className="text-xs p-2 rounded border border-surface-secondary">
                  <p className="font-semibold">{t.name}</p>
                  <p className="text-gray-500 mt-0.5">{t.desc}</p>
                  <p className="text-gray-400 mt-1">
                    £{t.totalCost}bn over {t.durationYears} years
                  </p>
                  <button
                    onClick={() => proposeProject(t.id)}
                    className="w-full mt-1 text-xs p-1.5 rounded border border-brand bg-brand/10 font-semibold"
                  >
                    Propose
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {G.inPower && (
        <div>
          <h3 className="text-xs font-semibold text-gray-500 mb-2">
            Delivery Performance (Headroom: £{G.economy.headroom.toFixed(1)}bn)
          </h3>
          <div className="space-y-1.5">
            {Object.entries(G.govPerformance).map(([areaId, score]) => {
              const area = POLICY_AREAS.find((a) => a.id === areaId)
              return (
                <div key={areaId} className="flex items-center gap-2">
                  <span className="text-xs w-20 truncate">{area?.label ?? areaId}</span>
                  <div className="flex-1 h-2 bg-surface-secondary rounded">
                    <div
                      className={`h-2 rounded ${score < 40 ? 'bg-danger' : 'bg-success'}`}
                      style={{ width: `${score}%` }}
                    />
                  </div>
                  <span className="text-xs w-8 text-right">{score.toFixed(0)}</span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
