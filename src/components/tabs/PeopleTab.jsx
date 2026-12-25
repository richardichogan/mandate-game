import { useState } from 'react'
import { useGameStore } from '../../store/gameStore'
import { RELATIONS } from '../../data/relations'
import { computeLeadershipSecurity } from '../../engine/leadership'
import { money } from '../../utils/format'
import { Avatar, Meter, Section, Segments } from '../ui/Bits'

function Person({ name, role, value, color, note }) {
  return (
    <li className="person">
      <Avatar name={name} color={color} />
      <div><b>{name}</b><small>{role}{note ? `. ${note}` : ''}</small></div>
      <span className="track" aria-hidden="true"><span className="fill" style={{ width: `${value}%`, background: value < 35 ? 'var(--down)' : 'var(--green)' }} /></span>
      <span className="num">{Math.round(value)}</span>
    </li>
  )
}

function Leader({ G }) {
  const security = computeLeadershipSecurity(G)
  return (
    <>
      <div className="leader">
        <Avatar initials={G.leaderInitials} name={G.leaderName || G.party} color={G.partyColor} size={64} />
        <div><h2>{G.leaderName || 'The leader'}</h2><p>{G.party}, {money(G.funds)} in the bank, {G.seatsActual?.player ?? 0} MPs{G.councillors != null ? `, ${G.councillors} councillors` : ''}{G.terms ? `. Elections won: ${G.terms}` : ''}</p></div>
      </div>
      <Section title="Your position">
        <Meter label="Leadership security" value={security} mark={35} color={security < 35 ? 'var(--down)' : security < 45 ? 'var(--warn)' : 'var(--up)'} />
        <p className="muted">{(G.weeksBelowThreshold ?? 0) > 0 ? `Below the line for ${G.weeksBelowThreshold} week${G.weeksBelowThreshold === 1 ? '' : 's'}. At four, your MPs move against you.` : 'Four weeks below the line and your MPs can force a leadership vote.'}</p>
        <Meter label="Party morale" value={G.partyMorale ?? 60} />
        <Meter label="Public trust" value={G.trust} />
        <Meter label="Competence" value={G.competence} />
      </Section>
      <Section title="Skills">
        {[['charisma', 'Charisma'], ['economics', 'Economics'], ['media', 'Media'], ['party', 'Party management'], ['vision', 'Vision']].map(([k, label]) => <Meter key={k} label={label} value={G.stats[k]} color={G.partyColor} />)}
        <p className="muted">Skills fade slowly if you stop using them.</p>
      </Section>
    </>
  )
}

function Reshuffle({ G }) {
  const replace = useGameStore((s) => s.replaceMinister)
  const [id, setId] = useState('')
  const wait = 8 - (G.weeksElapsed - (G.lastReshuffleWeek ?? -99))
  if (wait > 0) return <p className="muted">You reshuffled recently. Wait {wait} more week{wait === 1 ? '' : 's'}.</p>
  return (
    <div className="row">
      <select className="picker grow" aria-label="Choose someone to replace" value={id} onChange={(e) => setId(e.target.value)}>
        <option value="">Choose someone to replace</option>
        {G.shadowCabinet.map((m) => <option key={m.id} value={m.id}>{m.name}, {m.role}</option>)}
      </select>
      <button className="btn quiet" disabled={!id} onClick={() => { replace(id); setId('') }}>Replace</button>
    </div>
  )
}

function Record({ G }) {
  const entries = [...(G.hansard ?? [])].reverse().slice(0, 60)
  return (
    <Section title="The record">
      {entries.length === 0 && <p className="empty">Nothing on the record yet. Votes, Budgets and elections are listed here.</p>}
      <ol className="record">{entries.map((e, i) => <li key={i}><time>{e.year}, week {e.week}</time><p>{e.summary}</p></li>)}</ol>
    </Section>
  )
}

export default function PeopleTab() {
  const G = useGameStore((s) => s.G)
  const [view, setView] = useState('leader')
  return (
    <>
      <Segments label="Party" value={view} onChange={setView} options={[{ id: 'leader', label: 'You' }, { id: 'team', label: 'Your side' }, { id: 'gov', label: 'Their side' }, { id: 'record', label: 'Record' }]} />
      {view === 'leader' && <Leader G={G} />}
      {view === 'team' && (
        <>
          <Section title="Inner circle" aside="Relationship"><ul className="people">{RELATIONS.map((p) => <Person key={p.key} name={p.name} role={p.role} value={G.relations[p.key] ?? 50} color="#2f5d50" />)}</ul></Section>
          <Section title="Rebels" aside="Loyalty"><ul className="people">{(G.rebels ?? []).map((r) => <Person key={r.key} name={r.name} role={r.role} value={r.loyalty} color="#7a4a1f" note={`${r.wing} wing`} />)}</ul></Section>
          <Section title={G.inPower ? 'Cabinet' : 'Shadow Cabinet'} aside="Approval">
            <ul className="people">{(G.shadowCabinet ?? []).map((m) => <Person key={m.id} name={m.name} role={m.role} value={m.approval} color={G.partyColor} note={G.policies[m.areaId] ? '' : G.inPower ? 'No delivery plan' : 'No pledge to defend yet'} />)}</ul>
            <Reshuffle G={G} />
          </Section>
        </>
      )}
      {view === 'gov' && <Section title={G.inPower ? 'The opposition front bench' : 'The Cabinet'} aside="Approval"><ul className="people">{(G.govCast ?? []).map((m) => <Person key={m.id} name={m.name} role={m.role} value={m.approval} color="#46525c" note={m.archetype} />)}</ul></Section>}
      {view === 'record' && <Record G={G} />}
    </>
  )
}
