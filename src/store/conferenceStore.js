import { create } from 'zustand'
import { SPEECH_SIGNALS } from '../data/speeches'

const clamp = (v, min, max) => Math.min(max, Math.max(min, v))

const VENUES = ['Brighton Centre', 'Manchester Central', 'Liverpool ACC', 'Birmingham ICC']

export const useConferenceStore = create((set, get) => ({
  open: false,
  phase: 'idle',
  year: null,
  venue: '',
  rebelIdx: 0,
  rebelMod: 0,
  rebelOutcomes: [],
  speechSignals: [],
  confPartyBoost: 0,
  voteResult: null,
  voteSupport: 0,
  overallVerdict: '',

  openConference: (year) => {
    set({
      open: true,
      phase: 'intro',
      year,
      venue: VENUES[Math.floor(Math.random() * VENUES.length)],
      rebelIdx: 0,
      rebelMod: 0,
      rebelOutcomes: [],
      speechSignals: [],
      confPartyBoost: 0,
      voteResult: null,
      voteSupport: 0,
      overallVerdict: ''
    })
  },

  beginConference: () => {
    set({ phase: 'day1' })
  },

  chooseTone: (rebelMod) => {
    set({ rebelMod, phase: 'day2_rebel' })
  },

  resolveRebel: async (choiceIdx) => {
    const { useGameStore } = await import('./gameStore')
    const G = useGameStore.getState().G
    if (!G) return

    const { rebelIdx, rebelOutcomes, confPartyBoost } = get()
    const rebel = G.rebels[rebelIdx]
    if (!rebel) return

    const confEntryIdx = (G.conferencesHeld) % rebel.conferences.length
    const confEntry = rebel.conferences[confEntryIdx]
    const choice = confEntry.choices[choiceIdx]
    if (!choice) return

    // Update rebel loyalty and memory at runtime.
    const newRebels = G.rebels.map((r, idx) => {
      if (idx !== rebelIdx) return r
      const newLoyalty = clamp(r.loyalty + choice.loyaltyChange, 5, 95)
      const newMemory = [...r.memory, `${choice.text} — ${choice.outcome}`]
      return { ...r, loyalty: newLoyalty, memory: newMemory }
    })

    useGameStore.setState({ G: { ...G, rebels: newRebels } })

    const outcomeSign = choice.rebelLoyalty >= 0 ? 1 : -1
    const newOutcomes = [...rebelOutcomes, { rebelKey: rebel.key, sign: outcomeSign, choice }]
    const newBoost = confPartyBoost + choice.partyBoost

    const nextIdx = rebelIdx + 1
    if (nextIdx >= 3) {
      set({
        rebelIdx: nextIdx,
        rebelOutcomes: newOutcomes,
        confPartyBoost: newBoost,
        phase: 'day3_speech'
      })
    } else {
      set({
        rebelIdx: nextIdx,
        rebelOutcomes: newOutcomes,
        confPartyBoost: newBoost
      })
    }
  },

  selectSignal: (id) => {
    const { speechSignals } = get()
    if (speechSignals.includes(id) || speechSignals.length >= 3) return
    set({ speechSignals: [...speechSignals, id] })
  },

  deselectSignal: (id) => {
    set({ speechSignals: get().speechSignals.filter((s) => s !== id) })
  },

  deliverSpeech: async () => {
    const { useGameStore } = await import('./gameStore')
    const G = useGameStore.getState().G
    if (!G) return

    const { rebelOutcomes, speechSignals, confPartyBoost } = get()
    const signals = speechSignals.map((id) => SPEECH_SIGNALS.find((s) => s.id === id)).filter(Boolean)

    const partyBaseline = (G.stats.party - 50) * 0.4
    const rebelContribution = rebelOutcomes.reduce((sum, o) => sum + (o.sign > 0 ? 3 : -5), 0)
    const signalContribution = signals.reduce((sum, s) => sum + s.party, 0)

    const support = clamp(
      50 + partyBaseline + rebelContribution + signalContribution + confPartyBoost,
      20,
      85
    )

    const against = clamp((100 - support) * 0.7, 0, 100)
    const abstain = clamp(100 - support - against, 0, 100)

    let overallVerdict = 'disastrous'
    if (support > 65) overallVerdict = 'triumphant'
    else if (support > 50) overallVerdict = 'solid'
    else if (support > 35) overallVerdict = 'shaky'

    set({
      voteResult: { support, against, abstain },
      voteSupport: support,
      overallVerdict,
      phase: 'vote'
    })
  },

  goToResult: () => {
    set({ phase: 'result' })
  },

  finishConference: async () => {
    const { useGameStore } = await import('./gameStore')
    const { pushHansard } = await import('../engine/hansard')
    const { voteSupport, year, overallVerdict } = get()

    const pollsEffect = (voteSupport - 50) / 20
    const partyEffect = (voteSupport - 50) / 10

    useGameStore.getState().applyEff({ polls: pollsEffect, party: partyEffect })

    const G = useGameStore.getState().G
    if (G) {
      useGameStore.setState({
        G: {
          ...G,
          conferencesHeld: G.conferencesHeld + 1,
          lastConfYear: year,
          hansard: pushHansard(G.hansard, {
            week: G.weeksElapsed,
            year,
            chamber: 'commons',
            type: 'conference_vote',
            summary: `Party conference vote concluded with ${Math.round(voteSupport)}% support (${overallVerdict}).`
          })
        }
      })
    }

    set({
      open: false,
      phase: 'idle',
      rebelIdx: 0,
      rebelMod: 0,
      rebelOutcomes: [],
      speechSignals: [],
      confPartyBoost: 0,
      voteResult: null,
      voteSupport: 0,
      overallVerdict: ''
    })
  }
}))
