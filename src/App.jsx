import { useGameStore } from './store/gameStore'
import StartScreen from './components/start/StartScreen'
import TopBar from './components/layout/TopBar'
import Dock from './components/layout/Dock'
import BriefingTab from './components/tabs/BriefingTab'
import PolicyTab from './components/tabs/PolicyTab'
import EconomyTab from './components/tabs/EconomyTab'
import PollingTab from './components/tabs/PollingTab'
import PeopleTab from './components/tabs/PeopleTab'
import ConferenceOverlay from './components/conference/ConferenceOverlay'
import ElectionResult from './components/events/ElectionResult'
import Chamber from './components/ui/Chamber'
import { inkOn, weeksText } from './utils/format'

const TABS = { briefing: BriefingTab, policy: PolicyTab, economy: EconomyTab, polling: PollingTab, people: PeopleTab }

function GameOver({ G }) {
  const quitToMenu = useGameStore((s) => s.quitToMenu)
  return (
    <main className="start">
      <div className="stage">
        <h1>{G.leaderName || 'The leader'} is out</h1>
        <Chamber seats={G.seatsActual} governmentId={G.governmentPartyId} playerColor={G.partyColor} />
        <p>{G.gameOverReason === 'leadership_challenge' ? 'Your own MPs voted you out.' : 'The game has ended.'}</p>
      </div>
      <div className="start-panel">
        <ul className="agenda">
          <li><span>Time as leader</span><b>{weeksText(G.weeksElapsed ?? 0)}</b></li>
          <li><span>Final poll share</span><b>{G.polls.toFixed(1)}%</b></li>
          <li><span>Seats held</span><b>{G.seatsActual?.player ?? 0}</b></li>
          <li><span>Elections won</span><b>{G.terms ?? 0}</b></li>
        </ul>
        <button className="btn wide big" onClick={quitToMenu}>Start again</button>
      </div>
    </main>
  )
}

export default function App() {
  const G = useGameStore((s) => s.G)
  const activeTab = useGameStore((s) => s.activeTab)
  if (!G) return <StartScreen />
  if (G.gameOver) return <GameOver G={G} />
  const Tab = TABS[activeTab] ?? BriefingTab
  return (
    <div className="shell" style={{ '--party': G.partyColor, '--on-party': inkOn(G.partyColor) }}>
      <TopBar />
      <main className="content"><Tab /></main>
      <Dock />
      <ConferenceOverlay />
      <ElectionResult />
    </div>
  )
}
