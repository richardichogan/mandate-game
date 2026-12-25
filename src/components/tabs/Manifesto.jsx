import { useState } from 'react'
import { useGameStore } from '../../store/gameStore'
import { POLICY_AREAS } from '../../data/policies'
import { MANIFESTO_TEMPLATES } from '../../data/manifesto'
import { PARTIES } from '../../data/parties'
import { Section } from '../ui/Bits'

function Spectrum({ G }) {
  const you = G.ideology ?? 50
  return (
    <div className="spectrum">
      <div className="spectrum-line">
        {PARTIES.map((p) => <i key={p.id} title={p.name} style={{ left: `${p.leanIdeology}%`, background: p.color }} />)}
        <b style={{ left: `${you}%`, background: G.partyColor }} />
      </div>
      <div className="spectrum-ends"><span>Left</span><span>{you < 35 ? 'You are on the left' : you < 45 ? 'You lean left' : you <= 55 ? 'You are in the centre' : you <= 65 ? 'You lean right' : 'You are on the right'}</span><span>Right</span></div>
      <ul className="legend">{PARTIES.map((p) => <li key={p.id}><i style={{ background: p.color }} />{p.shortName}</li>)}</ul>
    </div>
  )
}

export default function Manifesto() {
  const G = useGameStore((s) => s.G)
  const [copied, setCopied] = useState('')
  const entries = POLICY_AREAS.map((area) => {
    const list = G.inPower ? area.govStances : area.oppStances
    const stance = list.find((s) => s.id === G.policies[area.id])
    if (!stance) return null
    return { area, text: G.inPower ? `${stance.desc} £${stance.cost}bn a year over ${stance.timeline}.` : MANIFESTO_TEMPLATES[area.id](stance) }
  }).filter(Boolean)

  const copy = async () => {
    const text = [`${G.party}\nManifesto ${G.date.year}`, ...entries.map((e) => `${e.area.label}\n${e.text}`)].join('\n\n')
    try {
      await navigator.clipboard.writeText(text)
      setCopied('Copied')
    } catch {
      const range = document.createRange()
      range.selectNodeContents(document.getElementById('manifesto-text'))
      const sel = window.getSelection()
      sel.removeAllRanges()
      sel.addRange(range)
      setCopied('Selected, now press copy')
    }
    setTimeout(() => setCopied(''), 2500)
  }

  return (
    <>
      <Section title="Where you stand"><Spectrum G={G} /></Section>
      {entries.length === 0 ? (
        <p className="empty">Your manifesto writes itself from your pledges. Set one under Pledges and it appears here.</p>
      ) : (
        <article className="manifesto" id="manifesto-text" style={{ '--party': G.partyColor }}>
          <header><h2>{G.party}</h2><p>Manifesto {G.date.year}</p></header>
          {entries.map((e) => <section key={e.area.id}><h3>{e.area.label}</h3><p>{e.text}</p></section>)}
        </article>
      )}
      {entries.length > 0 && <button className="btn wide" onClick={copy}>{copied || 'Copy manifesto'}</button>}
    </>
  )
}
