import { create } from 'zustand'
import { SPEECH_SIGNALS } from '../data/speeches'
import { pushHansard } from '../engine/hansard'
import { useGameStore } from './gameStore'

const clamp = (v, min, max) => Math.min(max, Math.max(min, v))

const VENUES = ['Brighton Centre', 'Manchester Central', 'Liverpool ACC', 'Birmingham ICC']

const IDLE = {
  open: false,
  phase: 'idle',
  year: null,
  venue: '',
  tone: null,
  rebelIdx: 0,
  rebelMod: 0,
  rebelOutcomes: [],
  lastOutcome: null,
  speechSignals: [],
  confPartyBoost: 0,
  voteResult: null,
  voteSupport: 0,
  overallVerdict: ''
}

export const useConferenceStore = create((set, get) => ({
  ...IDLE,

  reset: () => set({ ...IDLE }),

  openConference: (year) => {
    set({ ...IDLE, open: true, phase: 'intro', year, venue: VENUES[Math.floor(Math.random() * VENUES.length)] })
  },

  beginConference: () => {
    set({ phase: 'day1' })
  },

  chooseTone: (rebelMod) => {
    set({ rebelMod, phase: 'day2_rebel' })
  },

  resolveRebel: (choiceIdx) => {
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
      const newMemory = [...r.memory, `You chose to ${choice.text.charAt(0).toLowerCase()}${choice.text.slice(1)}. ${choice.outcome}`]
      return { ...r, loyalty: newLoyalty, memory: newMemory }
    })

    useGameStore.setState({ G: { ...G, rebels: newRebels } })

    const outcomeSign = choice.rebelLoyalty >= 0 ? 1 : -1
    const newOutcomes = [...rebelOutcomes, { rebelKey: rebel.key, sign: outcomeSign, choice }]
    const newBoost = confPartyBoost + choice.partyBoost

    set({
      rebelOutcomes: newOutcomes,
      confPartyBoost: newBoost,
      lastOutcome: { text: choice.outcome, loyaltyChange: choice.loyaltyChange },
      phase: 'day2_outcome'
    })
  },

  // The hall's reaction is shown before the next rebel steps up.
  nextRebel: () => {
    const nextIdx = get().rebelIdx + 1
    const last = nextIdx >= (useGameStore.getState().G?.rebels.length ?? 3)
    set({ rebelIdx: nextIdx, lastOutcome: null, phase: last ? 'day3_speech' : 'day2_rebel' })
  },

  selectSignal: (id) => {
    const { speechSignals } = get()
    if (speechSignals.includes(id) || speechSignals.length >= 3) return
    set({ speechSignals: [...speechSignals, id] })
  },

  deselectSignal: (id) => {
    set({ speechSignals: get().speechSignals.filter((s) => s !== id) })
  },

  deliverSpeech: () => {
    const G = useGameStore.getState().G
    if (!G) return

    const { rebelOutcomes, speechSignals, confPartyBoost, rebelMod } = get()
    const signals = speechSignals.map((id) => SPEECH_SIGNALS.find((s) => s.id === id)).filter(Boolean)

    const partyBaseline = (G.stats.party - 50) * 0.4
    const rebelContribution = rebelOutcomes.reduce((sum, o) => sum + (o.sign > 0 ? 3 : -5), 0)
    const signalContribution = signals.reduce((sum, s) => sum + s.party, 0)

    const support = clamp(
      50 + partyBaseline + rebelContribution + signalContribution + confPartyBoost + rebelMod,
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

  finishConference: () => {
    const { voteSupport, year, overallVerdict, speechSignals, rebelOutcomes } = get()

    const pollsEffect = (voteSupport - 50) / 20
    const partyEffect = (voteSupport - 50) / 10

    // The speech and the deals with rebels carry their own effects, not just the vote.
    const signals = speechSignals.map((id) => SPEECH_SIGNALS.find((x) => x.id === id)).filter(Boolean)
    const total = (key) => signals.reduce((sum, x) => sum + (x[key] ?? 0), 0)
    const blocs = {}
    const addBloc = (key, amount) => { if (key) blocs[key] = (blocs[key] ?? 0) + amount }
    for (const x of signals) {
      x.pleases.forEach((b) => addBloc(b, 2))
      x.alienates.forEach((b) => addBloc(b, -2))
    }
    for (const { choice } of rebelOutcomes) addBloc(choice.pollBloc, choice.blocBoost ?? 0)
    useGameStore.getState().applyEff({
      polls: pollsEffect + total('polls') / 3,
      party: partyEffect,
      partyMorale: partyEffect,
      trust: total('trust') + rebelOutcomes.reduce((sum, o) => sum + (o.choice.trustHit ?? 0), 0),
      economics: total('economics'),
      blocs
    })

    const G = useGameStore.getState().G
    if (G) {
      useGameStore.setState({
        G: {
          ...G,
          ideology: clamp((G.ideology ?? 50) + total('ideologyShift') * 0.4, 5, 95),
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

    set({ ...IDLE })
    useGameStore.getState().resumeAutoPlayIfWanted()
  }
}))
