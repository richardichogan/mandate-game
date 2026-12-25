// PRESS_OUTLETS: real UK press mastheads with lean and bias characteristics.
// audienceShare values sum to ~100.
export const PRESS_OUTLETS = [
  { id: 'bbc', name: 'BBC News', lean: 'neutral', biasStrength: 0, audienceShare: 25 },
  { id: 'sun', name: 'The Sun', lean: 'pro-government', biasStrength: 0.8, audienceShare: 20 },
  { id: 'daily_mail', name: 'Daily Mail', lean: 'pro-government', biasStrength: 0.7, audienceShare: 16 },
  { id: 'guardian', name: 'The Guardian', lean: 'pro-opposition', biasStrength: 0.6, audienceShare: 13 },
  { id: 'telegraph', name: 'Daily Telegraph', lean: 'pro-government', biasStrength: 0.5, audienceShare: 10 },
  { id: 'mirror', name: 'Daily Mirror', lean: 'pro-opposition', biasStrength: 0.7, audienceShare: 8 },
  { id: 'financial_times', name: 'Financial Times', lean: 'pro-government', biasStrength: 0.3, audienceShare: 5 },
  { id: 'the_i', name: 'The i', lean: 'pro-opposition', biasStrength: 0.4, audienceShare: 3 }
]
