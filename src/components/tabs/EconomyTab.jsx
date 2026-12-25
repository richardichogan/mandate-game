import { useGameStore } from '../../store/gameStore'
import Figure from '../common/Figure'

function Indicator({ label, value, unit, color = 'bg-brand' }) {
  return (
    <div className="bg-white rounded p-3 border border-surface-secondary">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="text-lg font-semibold">
        {value.toFixed(1)}{unit}
      </p>
    </div>
  )
}

// World & Strategic Position tiers — turns the bare 0-100 techSovereignty/
// geopoliticalRisk numbers into a named standing rather than an abstract score.
function techTier(v) {
  if (v < 35) return { label: 'Falling Behind', color: '#A32D2D' }
  if (v < 65) return { label: 'Holding Pace', color: '#BA7517' }
  return { label: 'Leading Edge', color: '#639922' }
}
function tensionTier(v) {
  if (v < 35) return { label: 'Relatively Calm', color: '#639922' }
  if (v < 65) return { label: 'Elevated Tension', color: '#BA7517' }
  return { label: 'Crisis-Level', color: '#A32D2D' }
}

function StrategicCard({ label, value, tier, driverText }) {
  return (
    <div className="bg-white rounded p-3 border border-surface-secondary col-span-2 sm:col-span-1">
      <p className="text-xs text-gray-500">{label}</p>
      <div className="flex items-baseline gap-2 mt-0.5">
        <p className="text-lg font-semibold">{value.toFixed(0)}/100</p>
        <span
          className="text-[10px] font-semibold px-1.5 py-0.5 rounded text-white"
          style={{ backgroundColor: tier.color }}
        >
          {tier.label}
        </span>
      </div>
      {driverText && <p className="text-[11px] text-gray-500 mt-1.5 leading-snug">{driverText}</p>}
    </div>
  )
}

export default function EconomyTab() {
  const G = useGameStore((s) => s.G)
  if (!G) return null
  const e = G.economy
  const sectors = e.sectors ?? {}
  const history = G.history ?? []
  const latestWorldDriver = [...(G.hansard ?? [])].reverse().find((h) => h.type === 'trend_milestone')?.summary

  return (
    <div className="p-3 space-y-4">
      <div>
        <h3 className="text-xs font-semibold text-gray-500 mb-2">Headline Indicators</h3>
        <div className="grid grid-cols-2 gap-2">
          <Figure
            label="GDP Growth"
            value={e.growth}
            unit="%"
            history={history}
            field="growth"
            goodDirection="up"
          />
          <Figure
            label="Unemployment"
            value={e.unemployment}
            unit="%"
            history={history}
            field="unemployment"
            goodDirection="down"
          />
          <Figure
            label="Inflation (CPI)"
            value={e.inflation}
            unit="%"
            history={history}
            field="inflation"
            goodDirection="down"
          />
          <Figure
            label="Wage Growth"
            value={e.wageGrowth ?? 4.0}
            unit="%"
            history={history}
            field="wageGrowth"
            goodDirection="down"
          />
          <Figure
            label="Public Debt"
            value={e.debt}
            unit="% GDP"
            history={history}
            field="debt"
            goodDirection="down"
          />
          <Figure
            label="Fiscal Headroom"
            value={e.headroom}
            unit="bn"
            history={history}
            field="headroom"
            goodDirection="up"
          />
        </div>
      </div>

      <div>
        <h3 className="text-xs font-semibold text-gray-500 mb-2">Markets & Monetary Policy</h3>
        <div className="grid grid-cols-2 gap-2">
          <Figure
            label="BoE Base Rate"
            value={e.interestRate ?? 4.5}
            unit="%"
            history={history}
            field="interestRate"
            goodDirection="down"
          />
          <Figure
            label="10yr Gilt Yield"
            value={e.bondYield ?? 4.0}
            unit="%"
            history={history}
            field="bondYield"
            goodDirection="down"
          />
          <Figure
            label="Trade Balance"
            value={e.tradeBalance ?? -20}
            unit="bn/yr"
            history={history}
            field="tradeBalance"
            goodDirection="up"
          />
          <Figure
            label="FTSE 100"
            value={e.stockMarketIndex ?? 8200}
            unit=""
            history={history}
            field="stockMarketIndex"
            goodDirection="up"
          />
          <Figure
            label="Brent Crude"
            value={e.brentCrude ?? 78}
            unit=" $/bbl"
            history={history}
            field="brentCrude"
            goodDirection="down"
          />
          <Figure
            label="Sterling Index"
            value={e.gbpIndex ?? 100}
            unit=""
            history={history}
            field="gbpIndex"
            goodDirection="up"
          />
        </div>

        <div className="bg-white rounded p-3 border border-surface-secondary mt-2">
          <p className="text-xs font-semibold mb-2">Inflationary Pressures (pp/week)</p>
          <div className="space-y-1.5">
            {[
              { label: 'Energy (Brent Crude)', value: e.inflationPressures?.energy ?? 0 },
              { label: 'Wages', value: e.inflationPressures?.wages ?? 0 },
              { label: 'Sterling / Imports', value: e.inflationPressures?.currency ?? 0 },
              { label: 'Monetary Policy', value: e.inflationPressures?.policy ?? 0 }
            ].map((p) => (
              <div key={p.label} className="flex items-center justify-between text-xs">
                <span className="text-gray-500">{p.label}</span>
                <span
                  className="font-semibold"
                  style={{ color: p.value > 0.005 ? '#A32D2D' : p.value < -0.005 ? '#639922' : '#9ca3af' }}
                >
                  {p.value > 0 ? '+' : ''}{p.value.toFixed(3)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-xs font-semibold text-gray-500 mb-2">World & Strategic Position</h3>
        <div className="grid grid-cols-2 gap-2">
          <StrategicCard
            label="AI & Tech Standing"
            value={G.techSovereignty ?? 50}
            tier={techTier(G.techSovereignty ?? 50)}
          />
          <StrategicCard
            label="Global Tension Index"
            value={G.geopoliticalRisk ?? 30}
            tier={tensionTier(G.geopoliticalRisk ?? 30)}
          />
        </div>
        {latestWorldDriver && (
          <p className="text-[11px] text-gray-400 mt-2 italic">Latest development: {latestWorldDriver}</p>
        )}
      </div>

      <div>
        <h3 className="text-xs font-semibold text-gray-500 mb-2">Public Finances & Output</h3>
        <div className="grid grid-cols-2 gap-2">
          <Figure
            label="GDP"
            value={e.gdp ?? 2.3}
            unit=" £tn"
            history={history}
            field="gdp"
            goodDirection="up"
          />
          <Figure
            label="Employment Rate"
            value={e.employmentRate ?? 75.5}
            unit="%"
            history={history}
            field="employmentRate"
            goodDirection="up"
          />
          <Figure
            label="Welfare Bill"
            value={e.welfareBill ?? 250}
            unit=" £bn"
            history={history}
            field="welfareBill"
            goodDirection="down"
          />
          <Figure
            label="NHS/Health Budget"
            value={e.healthBudget ?? 190}
            unit=" £bn"
            history={history}
            field="healthBudget"
            goodDirection="down"
          />
          <Figure
            label="Defence Budget"
            value={e.defenceBudget ?? 56}
            unit=" £bn"
            history={history}
            field="defenceBudget"
            goodDirection="down"
          />
        </div>
      </div>

      <div>
        <h3 className="text-xs font-semibold text-gray-500 mb-2">Sector Breakdown (% of GDP)</h3>
        <div className="grid grid-cols-2 gap-2">
          <Indicator label="Services" value={sectors.services ?? 0} unit="%" />
          <Indicator label="Finance" value={sectors.finance ?? 0} unit="%" />
          <Indicator label="Manufacturing" value={sectors.manufacturing ?? 0} unit="%" />
          <Indicator label="Energy" value={sectors.energy ?? 0} unit="%" />
          <Indicator label="Agriculture" value={sectors.agriculture ?? 0} unit="%" />
        </div>
      </div>
    </div>
  )
}
