import { useGameStore } from './store/gameStore'
import StartScreen from './components/start/StartScreen'
import TopBar from './components/layout/TopBar'
import NavTabs from './components/layout/NavTabs'
import TimeControls from './components/layout/TimeControls'
import BriefingTab from './components/tabs/BriefingTab'
import PolicyTab from './components/tabs/PolicyTab'
import ManifestoTab from './components/tabs/ManifestoTab'
import StatsTab from './components/tabs/StatsTab'
import EconomyTab from './components/tabs/EconomyTab'
import PollingTab from './components/tabs/PollingTab'
import PeopleTab from './components/tabs/PeopleTab'
import ConferenceOverlay from './components/conference/ConferenceOverlay'

const TAB_COMPONENTS = {
  briefing: BriefingTab,
  policy: PolicyTab,
  manifesto: ManifestoTab,
  stats: StatsTab,
  economy: EconomyTab,
  polling: PollingTab,
  people: PeopleTab
}

function GameOverScreen() {
  const G = useGameStore((s) => s.G)
  const initGame = useGameStore((s) => s.initGame)

  if (!G || !G.gameOver) return null

  const reasonText =
    G.gameOverReason === 'leadership_challenge'
      ? 'You lost a leadership election and have been removed as party leader.'
      : 'The game has ended.'

  const weeksStr = G.weeksElapsed ?? 0
  const yearsStr = ((weeksStr / 52) | 0)
  const finalPolls = G.polls ?? 0

  return (
    <div className="w-full max-w-game min-h-screen flex flex-col bg-surface justify-center items-center p-4">
      <div className="bg-white rounded-lg p-8 shadow-lg text-center max-w-md">
        <h1 className="text-2xl font-bold mb-4 text-red-600">Game Over</h1>
        <p className="text-lg font-semibold mb-2">{G.party} — Leadership Lost</p>
        <p className="text-sm text-gray-600 mb-4">{reasonText}</p>
        <div className="bg-gray-100 rounded p-4 mb-6 text-sm">
          <div className="mb-2">
            <span className="font-semibold">Weeks survived:</span> {weeksStr} ({yearsStr} years)
          </div>
          <div>
            <span className="font-semibold">Final poll share:</span> {finalPolls.toFixed(1)}%
          </div>
        </div>
        <button
          onClick={() => {
            // Reset to start screen by clearing G
            useGameStore.setState({ G: null })
          }}
          className="bg-brand text-white px-6 py-2 rounded font-semibold hover:opacity-90"
        >
          New Game
        </button>
      </div>
    </div>
  )
}

function App() {
  const G = useGameStore((s) => s.G)
  const activeTab = useGameStore((s) => s.activeTab)

  if (!G) {
    return <StartScreen />
  }

  // F8: Check for game over (leadership challenge lost)
  if (G.gameOver) {
    return <GameOverScreen />
  }

  const ActiveTabComponent = TAB_COMPONENTS[activeTab] ?? BriefingTab

  return (
    <div className="w-full max-w-game min-h-screen flex flex-col bg-surface">
      <TopBar />
      <NavTabs />
      <div className="flex-1 overflow-y-auto">
        <ActiveTabComponent />
      </div>
      <TimeControls />
      <ConferenceOverlay />
    </div>
  )
}

export default App
