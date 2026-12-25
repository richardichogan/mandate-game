import { useConferenceStore } from '../../store/conferenceStore'

const VERDICTS = {
  triumphant: 'A triumph. They are still on their feet.',
  solid: 'Solid. You leave stronger than you arrived.',
  shaky: 'Shaky. The bar was full of people counting numbers.',
  disastrous: 'A disaster. Someone has already briefed the Sundays.'
}

export default function VoteResult() {
  const { voteResult, overallVerdict, finishConference } = useConferenceStore()
  if (!voteResult) return null
  const { support, against, abstain } = voteResult
  return (
    <>
      <h1>{Math.round(support)}% back you</h1>
      <div className="vote" role="img" aria-label={`For ${Math.round(support)}%, against ${Math.round(against)}%, abstained ${Math.round(abstain)}%`}>
        <span style={{ flexGrow: support, background: 'var(--party)' }} /><span style={{ flexGrow: abstain, opacity: 0.25 }} /><span style={{ flexGrow: against, opacity: 0.6 }} />
      </div>
      <ul className="vote-key"><li>For {Math.round(support)}%</li><li>Abstained {Math.round(abstain)}%</li><li>Against {Math.round(against)}%</li></ul>
      <p className="motion">{VERDICTS[overallVerdict]}</p>
      <button className="btn light big wide" onClick={finishConference}>Go home</button>
    </>
  )
}
