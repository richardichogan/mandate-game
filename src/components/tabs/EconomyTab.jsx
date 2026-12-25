import { useState } from 'react'
import { useGameStore } from '../../store/gameStore'
import { getSeries } from '../../engine/history'
import { Meter, Section } from '../ui/Bits'
import { Spark, TrendChart } from '../ui/Charts'

const pc = (v) => `${v.toFixed(1)}%`
const bn = (v) => `${v < 0 ? '-' : ''}£${Math.abs(v).toFixed(0)}bn`
const GROUPS = [
  { title: 'What voters feel', rows: [
    { label: 'Inflation', field: 'inflation', good: 'down', show: pc },
    { label: 'Growth', field: 'growth', good: 'up', show: pc },
    { label: 'GDP', field: 'gdp', good: 'up', show: (v) => `£${v.toFixed(2)}tn` },
    { label: 'Unemployment', field: 'unemployment', good: 'down', show: pc },
    { label: 'People in work', field: 'employmentRate', good: 'up', show: pc },
    { label: 'Wage growth', field: 'wageGrowth', good: 'up', show: pc }
  ] },
  { title: 'What the Treasury has', rows: [
    { label: 'Fiscal headroom', field: 'headroom', good: 'up', show: (v) => `${v < 0 ? '-' : ''}£${Math.abs(v).toFixed(1)}bn` },
    { label: 'Public debt, share of GDP', field: 'debt', good: 'down', show: pc },
    { label: 'Welfare bill', field: 'welfareBill', good: 'down', show: bn },
    { label: 'Health budget', field: 'healthBudget', good: 'up', show: bn },
    { label: 'Defence budget', field: 'defenceBudget', good: 'up', show: bn }
  ] },
  { title: 'What the markets say', rows: [
    { label: 'Bank Rate', field: 'interestRate', good: 'down', show: (v) => `${v.toFixed(2)}%` },
    { label: '10-year gilt yield', field: 'bondYield', good: 'down', show: pc },
    { label: 'FTSE 100', field: 'stockMarketIndex', good: 'up', show: (v) => Math.round(v).toLocaleString('en-GB') },
    { label: 'Sterling index', field: 'gbpIndex', good: 'up', show: (v) => v.toFixed(1) },
    { label: 'Brent crude, a barrel', field: 'brentCrude', good: 'down', show: (v) => `$${v.toFixed(0)}` },
    { label: 'Trade balance, a year', field: 'tradeBalance', good: 'up', show: bn }
  ] }
]
const SECTORS = [['services', 'Services'], ['finance', 'Finance'], ['manufacturing', 'Manufacturing'], ['energy', 'Energy'], ['agriculture', 'Agriculture']]
const PRESSURES = [['energy', 'Energy prices'], ['wages', 'Wages'], ['currency', 'Weak sterling'], ['policy', 'Bank Rate']]

function Row({ row, G }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="fig">
      <button aria-expanded={open} onClick={() => setOpen(!open)}>
        <span>{row.label}</span>
        <Spark data={getSeries(G.history, row.field, 12)} good={row.good} />
        <b>{row.show(G.economy[row.field] ?? 0)}</b>
      </button>
      {open && <TrendChart height={140} series={[{ label: row.label, color: 'var(--green)', data: getSeries(G.history, row.field, 104) }]} />}
    </div>
  )
}

export default function EconomyTab() {
  const G = useGameStore((s) => s.G)
  const pressures = G.economy.inflationPressures ?? {}
  const biggest = Math.max(0.03, ...PRESSURES.map(([k]) => Math.abs(pressures[k] ?? 0)))
  const world = [...(G.hansard ?? [])].reverse().find((h) => h.type === 'trend_milestone')?.summary
  const tech = G.techSovereignty ?? 50
  const risk = G.geopoliticalRisk ?? 30
  return (
    <>
      {GROUPS.map((g) => <Section key={g.title} title={g.title}><div className="figs">{g.rows.map((r) => <Row key={r.field} row={r} G={G} />)}</div></Section>)}
      <Section title="What is moving inflation">
        <div className="pressures">
          {PRESSURES.map(([k, label]) => {
            const v = pressures[k] ?? 0
            const w = (Math.abs(v) / biggest) * 50
            return (
              <div key={k}><span>{label}</span>
                <span className="diverge"><i style={{ width: `${w}%`, [v >= 0 ? 'left' : 'right']: '50%', background: v >= 0 ? 'var(--down)' : 'var(--up)' }} /></span>
                <b>{Math.abs(v) < 0.001 ? 'None' : v > 0 ? 'Pushing up' : 'Pulling down'}</b></div>
            )
          })}
        </div>
      </Section>
      <Section title="Where the money is made" aside="Share of GDP">
        {SECTORS.map(([k, label]) => <Meter key={k} label={label} value={G.economy.sectors?.[k] ?? 0} max={60} text={`${G.economy.sectors?.[k] ?? 0}%`} />)}
      </Section>
      <Section title="Britain in the world">
        <Meter label="AI and tech standing" value={tech} color={tech < 35 ? 'var(--down)' : 'var(--green)'} />
        <Meter label="Global tension" value={risk} color={risk > 65 ? 'var(--down)' : risk > 35 ? 'var(--warn)' : 'var(--green)'} />
        {world && <p className="muted">Latest: {world}</p>}
      </Section>
    </>
  )
}
