import { useState } from 'react'
import { useGameStore } from '../../store/gameStore'
import { CAMPAIGN_WEEKS } from '../../data/campaign'
import { majorityOf } from '../../engine/seats'
import { partyName } from '../../engine/election'
import { weeksText } from '../../utils/format'
import { Section } from '../ui/Bits'

export function CampaignBanner() {
  const G = useGameStore((s) => s.G)
  if (!G.campaign) return null
  const left = CAMPAIGN_WEEKS.length - G.campaign.week
  return (
    <div className="prompt">
      <h2>{left > 0 ? `${left} week${left === 1 ? '' : 's'} to polling day` : 'Polling day'}</h2>
      <p>If the country voted now you would win {G.seatsProjected?.player ?? 0} seats. {majorityOf(G.seatsProjected)} make a majority.</p>
    </div>
  )
}

export default function GovernmentPanel() {
  const G = useGameStore((s) => s.G)
  const callElection = useGameStore((s) => s.callElection)
  const setTab = useGameStore((s) => s.setTab)
  const waiting = useGameStore((s) => s.pendingEvents.length)
  const [confirm, setConfirm] = useState(false)
  if (!G.inPower || G.campaign) return null

  const need = majorityOf(G.seatsActual)
  const partners = G.coalition?.partners ?? []
  const votes = (G.seatsActual.player ?? 0) + partners.reduce((n, id) => n + (G.seatsActual[id] ?? 0), 0)
  const unplanned = Object.keys(G.manifesto ?? {}).filter((id) => !G.policies[id]).length
  const wait = 48 - (G.weeksElapsed - G.parliamentFirstSatWeek)

  return (
    <Section title="Your government" aside={votes >= need ? `Majority of ${2 * votes - 2 * need + 2}` : `${need - votes} short of a majority`}>
      {G.coalition && <p>In coalition with {partners.map((id) => partyName(id, G)).join(' and ')}. Their patience is {G.coalition.patience > 60 ? 'good' : G.coalition.patience > 35 ? 'wearing thin' : 'nearly gone'}.</p>}
      {unplanned > 0 && (
        <p className="warning">{unplanned} manifesto promise{unplanned === 1 ? ' has' : 's have'} no delivery plan. <button className="text-btn" onClick={() => setTab('policy')}>Choose plans</button></p>
      )}
      <p className="muted">
        {wait > 0 ? `You can call an election in ${weeksText(wait)}.` : 'You can go to the country whenever you like. It must be within five years.'}
      </p>
      {wait <= 0 && (
        <button className="btn quiet wide" disabled={waiting > 0} onClick={() => (confirm ? (setConfirm(false), callElection()) : setConfirm(true))}>
          {confirm ? 'Tap again to dissolve Parliament' : 'Call a general election'}
        </button>
      )}
    </Section>
  )
}
