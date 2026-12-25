// GOV_CAST: named opposing government cabinet
export const GOV_CAST = [
  {
    id: 'pm',
    role: 'Prime Minister',
    name: 'Richard Pembroke',
    party: 'conservative',
    approval: 48,
    loyalty: 75,
    scandalRisk: 8,
    archetype: 'Cautious pragmatist'
  },
  {
    id: 'chancellor',
    role: 'Chancellor of the Exchequer',
    name: 'Helena Cross',
    party: 'conservative',
    approval: 42,
    loyalty: 68,
    scandalRisk: 12,
    archetype: 'Technocratic economist'
  },
  {
    id: 'home_secretary',
    role: 'Home Secretary',
    name: 'James Hartley',
    party: 'conservative',
    approval: 38,
    loyalty: 60,
    scandalRisk: 15,
    archetype: 'Hardline populist'
  },
  {
    id: 'foreign_secretary',
    role: 'Foreign Secretary',
    name: 'Priya Nayar',
    party: 'conservative',
    approval: 51,
    loyalty: 72,
    scandalRisk: 10,
    archetype: 'Diplomatic veteran'
  },
  {
    id: 'health_secretary',
    role: 'Health Secretary',
    name: 'Oliver Blackwood',
    party: 'conservative',
    approval: 55,
    loyalty: 70,
    scandalRisk: 7,
    archetype: 'NHS champion'
  }
]

// Pool of names for replacement ministers during reshuffles
export const SUCCESSOR_NAMES = [
  'Andrew Mitchell',
  'Catherine Walters',
  'David Thornton',
  'Emma Richardson',
  'George Sutton',
  'Harriet Powell',
  'Ian Fletcher',
  'Jessica Cornwall',
  'Kevin Nash',
  'Laura Bennett',
  'Michael Parsons',
  'Natalie York',
  'Owen Marsh',
  'Priscilla Dane',
  'Rafiq Ahmed',
  'Sophie Gallagher',
  'Thomas Brandt',
  'Una Fitzgerald',
  'Victor Osei',
  'Yvonne Clarke'
]

// The other side of the House when Labour is the one facing you.
export const LABOUR_CAST = GOV_CAST.map((m, i) => ({
  ...m,
  party: 'labour',
  name: ['Gareth Lowe', 'Miriam Stott', 'Dean Ackroyd', 'Farah Siddiqui', 'Colin Brierley'][i]
}))
