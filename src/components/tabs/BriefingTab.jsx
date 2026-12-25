import { useGameStore } from '../../store/gameStore'
import EventCard from '../events/EventCard'
import PMQCard from '../events/PMQCard'
import ResultCard from '../events/ResultCard'
import WeeklyPlan from './WeeklyPlan'
import GovernmentPanel, { CampaignBanner } from './GovernmentPanel'
import { Section } from '../ui/Bits'
import { programmeGap, PLEDGES_NEEDED } from '../../engine/election'
import { POLICY_AREAS } from '../../data/policies'
import { storyState, storyTitle } from '../../engine/stories'
import { comingUp, weeksText } from '../../utils/format'

const LEAN = { 'pro-government': 'Backs the government', 'pro-opposition': 'Friendly to you', neutral: 'Neutral' }

export default function BriefingTab() {
  const G = useGameStore((s) => s.G)
  const pendingEvents = useGameStore((s) => s.pendingEvents)
  const outcomeLog = useGameStore((s) => s.outcomeLog)
  const resolveEvent = useGameStore((s) => s.resolveEvent)
  const setTab = useGameStore((s) => s.setTab)

  const events = pendingEvents.filter((e) => e.id !== 'pmq_sentinel')
  const hasPMQ = pendingEvents.some((e) => e.id === 'pmq_sentinel')
  const pledges = POLICY_AREAS.filter((a) => G.policies[a.id]).length
  const stories = Object.entries(storyState(G).active).filter(([, s]) => s.last)
  const ended = Object.values(storyState(G).done).sort((a, b) => b.week - a.week).slice(0, 5)
  const press = (G.pressLog ?? []).slice(-6).reverse()
  const outcomes = outcomeLog.filter((o) => o.text).slice(-6).reverse()

  return (
    <>
      <ResultCard />
      <CampaignBanner />
      {hasPMQ && <PMQCard />}
      {events.map((event) => (
        <EventCard key={event.id} event={event} onChoice={(idx) => { resolveEvent(event.id, idx); window.scrollTo(0, 0) }} />
      ))}

      {pledges === 0 && pendingEvents.length === 0 && !G.inPower && !G.campaign && (
        <div className="prompt">
          <h2>You have no policies yet</h2>
          <p>Voters move towards parties that stand for something. Start with one or two pledges.</p>
          <button className="btn" onClick={() => setTab('policy')}>Choose a pledge</button>
        </div>
      )}

      {!G.inPower && pledges > 0 && programmeGap(G) > 0 && (
        <p className="warning">Voters cannot yet tell what you stand for. Until you have {PLEDGES_NEEDED} pledges you will underperform on polling day. You have {pledges}. <button className="text-btn" onClick={() => setTab('policy')}>Add pledges</button></p>
      )}

      <GovernmentPanel />
      <WeeklyPlan />

      <Section title="Coming up">
        <ul className="agenda">
          {comingUp(G).map((item) => <li key={item.label}><span>{item.label}</span><b>{item.about ? 'about ' : ''}{weeksText(item.weeks)}</b></li>)}
        </ul>
      </Section>

      {stories.length + ended.length > 0 && (
        <Section title="Your stories">
          <ul className="stories">
            {stories.map(([id, s]) => <li key={id}><b>{storyTitle(id, s.vars)}</b><span>Still running. You chose: {s.last}</span></li>)}
            {ended.map((s, i) => <li key={i} className="closed"><b>{s.title}</b><span>{s.ending}</span></li>)}
          </ul>
        </Section>
      )}

      <Section title="In the papers">
        {press.length === 0 && <p className="empty">Nothing yet. Give them a week.</p>}
        <ul className="papers">
          {press.map((p, i) => (
            <li key={i}><p>{p.headline}</p><span className={`outlet ${p.lean}`}>{p.outlet}<small>{LEAN[p.lean]}</small></span></li>
          ))}
        </ul>
      </Section>

      {outcomes.length > 0 && (
        <Section title="Your recent decisions">
          <ul className="log">{outcomes.map((o, i) => <li key={i} className={o.type}>{o.text}</li>)}</ul>
        </Section>
      )}
    </>
  )
}
