import { useGameStore } from '../../store/gameStore'
import { TRADEOFF_THRESHOLD } from '../../engine/marketingPlan'

const CATEGORIES = [
  { key: 'media', label: 'Media', warn: 'Heavy Media focus risks looking spin-heavy — trust may suffer.' },
  { key: 'ground', label: 'Ground Campaign', warn: 'Heavy Ground Campaign focus neglects media visibility.' },
  { key: 'party', label: 'Party Management', warn: 'Heavy Party Management focus causes poll stagnation — no public-facing push.' },
  { key: 'fundraising', label: 'Fundraising', warn: 'Heavy Fundraising focus hurts party morale.' }
]

const MEDIA_CHANNELS = [
  { key: 'social', label: 'Social', hint: 'Cheap, fast, volatile — carries gaffe risk if it dominates the mix.' },
  { key: 'print', label: 'Print', hint: 'Builds trust more durably than raw poll movement.' },
  { key: 'broadcast', label: 'Broadcast', hint: 'Reaches every bloc evenly; the steadiest but least efficient per pound.' }
]

export default function WeeklyPlanPanel() {
  const G = useGameStore((s) => s.G)
  const weeklyPlan = useGameStore((s) => s.weeklyPlan)
  const weeklyBudget = useGameStore((s) => s.weeklyBudget)
  const mediaChannelMix = useGameStore((s) => s.mediaChannelMix)
  const setWeeklyPlan = useGameStore((s) => s.setWeeklyPlan)
  const setWeeklyBudget = useGameStore((s) => s.setWeeklyBudget)
  const setMediaChannelMix = useGameStore((s) => s.setMediaChannelMix)

  if (!G) return null

  const maxBudget = G.funds
  const remainingFunds = G.funds - weeklyBudget

  const warnings = CATEGORIES.filter((c) => (weeklyPlan[c.key] ?? 0) > TRADEOFF_THRESHOLD)

  return (
    <div className="max-w-game mx-auto space-y-4">
      <div>
        <h3 className="text-xs font-semibold text-gray-500 mb-2">Weekly Marketing Plan</h3>
        <div className="space-y-3">
          {CATEGORIES.map((c) => (
            <div key={c.key}>
              <div className="flex items-center justify-between text-xs mb-1">
                <span>{c.label}</span>
                <span className="text-gray-500">{(weeklyPlan[c.key] ?? 0).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={weeklyPlan[c.key] ?? 0}
                onChange={(e) => setWeeklyPlan({ [c.key]: Number(e.target.value) })}
                className="w-full accent-brand"
              />
            </div>
          ))}
        </div>
      </div>

      {(weeklyPlan.media ?? 0) > 0 && (
        <div>
          <h3 className="text-xs font-semibold text-gray-500 mb-2">Media Channel Mix</h3>
          <div className="space-y-2">
            {MEDIA_CHANNELS.map((c) => (
              <div key={c.key}>
                <div className="flex items-center justify-between text-xs mb-0.5">
                  <span>{c.label}</span>
                  <span className="text-gray-500">{(mediaChannelMix?.[c.key] ?? 0).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={mediaChannelMix?.[c.key] ?? 0}
                  onChange={(e) => setMediaChannelMix({ [c.key]: Number(e.target.value) })}
                  className="w-full accent-brand"
                />
                <p className="text-[10px] text-gray-400">{c.hint}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <h3 className="text-xs font-semibold text-gray-500 mb-2">Weekly Budget</h3>
        <input
          type="range"
          min={0}
          max={maxBudget}
          step={1000}
          value={weeklyBudget}
          onChange={(e) => setWeeklyBudget(Number(e.target.value))}
          className="w-full accent-brand"
        />
        <div className="flex items-center justify-between text-xs mt-1">
          <span>£{weeklyBudget.toLocaleString()} committed</span>
          <span className="text-gray-500">£{remainingFunds.toLocaleString()} remaining</span>
        </div>
      </div>

      {warnings.length > 0 && (
        <div className="bg-warn/20 border border-warn text-warn text-xs rounded p-2 space-y-1">
          {warnings.map((w) => (
            <p key={w.key} className="font-semibold">{w.warn}</p>
          ))}
        </div>
      )}
    </div>
  )
}
