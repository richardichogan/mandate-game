import { useConferenceStore } from '../../store/conferenceStore'

export default function VoteResult() {
  const phase = useConferenceStore((s) => s.phase)
  const voteResult = useConferenceStore((s) => s.voteResult)
  const overallVerdict = useConferenceStore((s) => s.overallVerdict)
  const goToResult = useConferenceStore((s) => s.goToResult)
  const finishConference = useConferenceStore((s) => s.finishConference)

  if (!voteResult) return null

  return (
    <div className="p-4 text-night-text">
      <h2 className="text-sm font-semibold mb-3">Conference Vote</h2>

      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2">
          <span className="text-xs w-16">Support</span>
          <div className="flex-1 h-3 bg-night-sub/20 rounded">
            <div className="h-3 bg-success rounded" style={{ width: `${voteResult.support}%` }} />
          </div>
          <span className="text-xs w-10 text-right">{voteResult.support.toFixed(0)}%</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs w-16">Against</span>
          <div className="flex-1 h-3 bg-night-sub/20 rounded">
            <div className="h-3 bg-danger rounded" style={{ width: `${voteResult.against}%` }} />
          </div>
          <span className="text-xs w-10 text-right">{voteResult.against.toFixed(0)}%</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs w-16">Abstain</span>
          <div className="flex-1 h-3 bg-night-sub/20 rounded">
            <div className="h-3 bg-night-sub rounded" style={{ width: `${voteResult.abstain}%` }} />
          </div>
          <span className="text-xs w-10 text-right">{voteResult.abstain.toFixed(0)}%</span>
        </div>
      </div>

      <p className="text-sm font-semibold capitalize mb-4">Verdict: {overallVerdict}</p>

      {phase === 'vote' ? (
        <button onClick={goToResult} className="w-full py-2 rounded bg-brand text-white text-sm font-semibold">
          Continue
        </button>
      ) : (
        <button onClick={finishConference} className="w-full py-2 rounded bg-brand text-white text-sm font-semibold">
          Close conference
        </button>
      )}
    </div>
  )
}
