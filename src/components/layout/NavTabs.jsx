import { useGameStore } from '../../store/gameStore'

const TABS = [
  { id: 'briefing', label: 'Briefing' },
  { id: 'policy', label: 'Policy' },
  { id: 'manifesto', label: 'Manifesto' },
  { id: 'stats', label: 'Stats' },
  { id: 'economy', label: 'Economy' },
  { id: 'polling', label: 'Polling' },
  { id: 'people', label: 'People' }
]

export default function NavTabs() {
  const activeTab = useGameStore((s) => s.activeTab)
  const setTab = useGameStore((s) => s.setTab)

  return (
    <div className="w-full overflow-x-auto bg-surface-secondary border-b border-surface">
      <div className="flex">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setTab(tab.id)}
            className={`px-3 py-2 text-xs whitespace-nowrap border-b-2 ${
              activeTab === tab.id
                ? 'border-brand text-brand font-semibold'
                : 'border-transparent text-gray-500'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  )
}
