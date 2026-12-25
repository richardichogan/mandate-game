// Real-world-inspired establishment parties competing against the player's fictional party.
// Sinn Féin abstains from taking its Westminster seats, so its seats are excluded from
// the effective Commons working-majority denominator (see G.commonsEffectiveSize).
export const PARTIES = [
  { id: 'labour', name: 'Labour Party', shortName: 'Lab', color: '#E4003B', leanIdeology: 25, abstainsFromWestminster: false },
  { id: 'conservative', name: 'Conservative Party', shortName: 'Con', color: '#0087DC', leanIdeology: 75, abstainsFromWestminster: false },
  { id: 'libdem', name: 'Liberal Democrats', shortName: 'LD', color: '#FAA61A', leanIdeology: 45, abstainsFromWestminster: false },
  { id: 'snp', name: 'Scottish National Party', shortName: 'SNP', color: '#FDF38E', leanIdeology: 35, abstainsFromWestminster: false },
  { id: 'sinn_fein', name: 'Sinn Féin', shortName: 'SF', color: '#326760', leanIdeology: 20, abstainsFromWestminster: true },
  { id: 'plaid', name: 'Plaid Cymru', shortName: 'PC', color: '#005B54', leanIdeology: 30, abstainsFromWestminster: false },
  { id: 'dup', name: 'Democratic Unionist Party', shortName: 'DUP', color: '#D46A4C', leanIdeology: 80, abstainsFromWestminster: false },
  { id: 'green', name: 'Green Party', shortName: 'Green', color: '#6AB023', leanIdeology: 15, abstainsFromWestminster: false }
]
