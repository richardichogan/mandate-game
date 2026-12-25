// Cards you only see as Prime Minister. `delivery` moves a policy area's delivery score,
// `patience` moves your coalition partner's, when you have one.
const card = (id, tag, title, body, choices) => ({ id: `gov_${id}`, tag, title, body, choices })
const c = (text, outcomeTxt, effect, extra = {}) => ({
  text,
  outcomeTxt,
  effect,
  outcome: (effect.polls ?? 0) + (effect.trust ?? 0) > 0 ? 'positive' : (effect.polls ?? 0) + (effect.trust ?? 0) < 0 ? 'negative' : 'neutral',
  ...extra
})

export const GOV_MODE_EVENTS = [
  card('winter', 'NHS crisis', 'Ambulances are queuing outside A&E', 'A hard winter has hit early. Three trusts have declared critical incidents and the pictures are on every front page.', [
    c('Release emergency money', 'The money arrives in time to ease the worst of it.', { polls: 0.6, trust: 1, economy: { headroom: -2.5 } }, { delivery: { health: 5 } }),
    c('Send in managers and publish daily figures', 'The figures improve slowly and the scrutiny is relentless.', { trust: 0.5, economics: 1 }, { delivery: { health: 1 } }),
    c('Say this happens every winter', 'Nobody thought that was good enough.', { polls: -1.5, trust: -3 }, { delivery: { health: -5 } })
  ]),
  card('strikes', 'Strikes', 'Public sector unions ballot for action', 'Teachers, nurses and civil servants are voting at the same time. The Treasury says there is no more money.', [
    c('Settle above inflation', 'The strikes are called off. The Treasury is not speaking to you.', { polls: 0.4, party: 1, economy: { headroom: -3, inflation: 0.2 }, blocs: { public_sector: 5, business: -3 } }),
    c('Offer a multi-year deal tied to reform', 'Two unions accept and one holds out.', { trust: 1, economics: 1, economy: { headroom: -1 } }),
    c('Hold the line', 'Weeks of disruption follow. Some voters admire it.', { polls: -0.8, blocs: { public_sector: -6, business: 3 } }, { delivery: { education: -4, health: -3 } })
  ]),
  card('floods', 'Flooding', 'Rivers burst across the north', 'Thousands of homes are under water and the flood defences you inherited have failed.', [
    c('Go there and fund repairs today', 'You are photographed in waders. It helps more than you expected.', { polls: 0.8, trust: 2, economy: { headroom: -1.5 } }, { delivery: { climate: 2 } }),
    c('Chair the emergency committee from London', 'Competent, and invisible.', { trust: 0.3 }),
    c('Blame the last government', 'People with wet carpets do not care who to blame.', { polls: -0.8, trust: -2 })
  ]),
  card('boats', 'Immigration', 'Record week of Channel crossings', 'Your backbenches and the opposition want action, for opposite reasons.', [
    c('Sign a returns deal', 'It takes months, costs money and mostly works.', { polls: 0.6, trust: 1, economy: { headroom: -1 } }, { delivery: { immigration: 6 } }),
    c('Announce a crackdown', 'Headlines today. Court cases tomorrow.', { polls: 1, trust: -1.5, media: 1 }, { delivery: { immigration: -2 }, patience: -8 }),
    c('Open safe legal routes', 'Principled, and loudly attacked.', { polls: -0.8, trust: 0.5, blocs: { under30: 4, rural: -5 } }, { delivery: { immigration: 2 }, patience: 4 })
  ]),
  card('sleaze', 'Scandal', 'A minister is caught handing contracts to a friend', 'The paperwork is not good. The minister says it was all above board.', [
    c('Sack them today', 'Clean and quick. Their friends on the backbenches remember it.', { trust: 2, party: -2 }),
    c('Refer it to an inquiry', 'The story runs for another month.', { polls: -0.8, trust: -1 }),
    c('Back your minister', 'They resign a fortnight later anyway, and you look weak.', { polls: -2, trust: -4, partyMorale: -3 }, { patience: -10 })
  ]),
  card('cyber', 'Cyber attack', 'Ransomware has taken down benefit payments', 'Hundreds of thousands of people may not be paid on Friday.', [
    c('Pay out manually and rebuild properly', 'Expensive, unglamorous and correct.', { trust: 2, economy: { headroom: -1.5 } }, { delivery: { welfare: -1 } }),
    c('Name the hostile state responsible', 'You look strong. The payments are still late.', { polls: 0.5, media: 1, trust: -1 }, { delivery: { welfare: -4, defence: 2 } }),
    c('Say it is an IT supplier problem', 'It was your system and everyone knows it.', { polls: -1.2, trust: -3 }, { delivery: { welfare: -6 } })
  ]),
  card('schools', 'Schools', 'Unsafe concrete shuts classrooms', 'More than a hundred schools cannot open fully in September.', [
    c('Fund a national repair programme', 'Parents notice. So does the bond market.', { polls: 0.5, trust: 1.5, economy: { headroom: -3, bondYield: 0.1 } }, { delivery: { education: 5, housing: -1 } }),
    c('Put up temporary classrooms', 'A sticking plaster, and it shows.', { polls: -0.3 }, { delivery: { education: -2 } }),
    c('Leave it to councils', 'Councils say they have no money, on camera.', { polls: -1.2, trust: -2 }, { delivery: { education: -6 } })
  ]),
  card('steel', 'Trade', 'Washington raises tariffs on British exports', 'Thousands of jobs in your target seats are exposed.', [
    c('Negotiate quietly', 'You get a partial exemption after several awkward calls.', { trust: 1, economics: 1 }),
    c('Retaliate', 'It plays well for a week, then prices rise.', { polls: 0.6, economy: { inflation: 0.3, growth: -0.2 }, blocs: { business: -4 } }),
    c('Subsidise the affected plants', 'The plants stay open. The bill does too.', { polls: 0.4, economy: { headroom: -2.5 }, blocs: { business: 3 } }, { delivery: { economy: 3 } })
  ]),
  card('rebellion', 'Backbenches', 'Forty of your own MPs threaten to vote you down', 'A flagship vote is on Tuesday. Your whips are not confident.', [
    c('Make concessions', 'The bill passes, thinner than it was.', { partyMorale: 2, polls: -0.3 }, { delivery: { welfare: -2 } }),
    c('Make it a confidence matter', 'They back down. They will not forget.', { partyMorale: -4, party: 2, trust: 0.5 }),
    c('Pull the vote', 'The word of the week is chaos.', { polls: -1.2, trust: -2, partyMorale: -2 }, { patience: -6 })
  ]),
  card('energy', 'Energy', 'Wholesale gas prices double in a month', 'Bills are about to jump and winter is coming.', [
    c('Cap household bills', 'Families are relieved and the Treasury is emptied.', { polls: 1.2, economy: { headroom: -5, inflation: -0.2 } }, { delivery: { climate: -2 } }),
    c('Target help at the poorest', 'Fair, and resented by those just above the line.', { trust: 1, economy: { headroom: -2 }, blocs: { pensioners: 4, homeowners: -2 } }),
    c('Ride it out and build supply', 'Right in ten years. Painful this winter.', { polls: -1.5, economics: 1, economy: { inflation: 0.3 } }, { delivery: { climate: 5 } })
  ]),
  card('prisons', 'Justice', 'The prisons are full', 'Officials say there will be no cells left within three weeks.', [
    c('Release some prisoners early', 'It works, and one of them is on the front page by Friday.', { polls: -0.8, trust: 0.5 }, { delivery: { justice: 3 } }),
    c('Build emergency places', 'Slow and costly, but you look serious.', { trust: 1, economy: { headroom: -2 } }, { delivery: { justice: 5 } }),
    c('Tell judges to wait', 'The courts grind to a halt.', { polls: -0.5, trust: -2 }, { delivery: { justice: -7 } })
  ]),
  card('defence', 'Defence', 'Allies ask for British troops', 'A crisis on the edge of Europe. The request is formal and public.', [
    c('Deploy, after a Commons vote', 'You carry the House and look like a Prime Minister.', { polls: 0.5, trust: 1, economy: { headroom: -1.5 } }, { delivery: { defence: 4 }, patience: -5 }),
    c('Send equipment only', 'Allies are polite about it.', { trust: 0.2 }, { delivery: { defence: 1 } }),
    c('Refuse', 'Popular with some and quietly alarming to others.', { polls: -0.4, trust: -1, blocs: { under30: 3 } }, { delivery: { defence: -3 }, patience: 4 })
  ]),
  card('rail', 'Transport', 'A rail franchise collapses overnight', 'Commuters wake up to no trains.', [
    c('Take it into public ownership', 'Trains run by Monday.', { polls: 0.5, blocs: { business: -3, public_sector: 3 }, economy: { headroom: -1 } }, { delivery: { transport: 3 } }),
    c('Find another operator', 'It takes weeks and nobody enjoys them.', { polls: -0.5 }, { delivery: { transport: -2 } }),
    c('Bail out the current one', 'Rewarding failure is a hard sell.', { trust: -2, economy: { headroom: -1.5 } }, { delivery: { transport: 1 } })
  ]),
  card('housing', 'Housing', 'Builders say your targets are impossible', 'Planning objections and material costs have stalled sites across the country.', [
    c('Override local planning', 'Homes get built and your rural MPs get angry.', { party: -1, blocs: { renters: 4, rural: -4 } }, { delivery: { housing: 7 } }),
    c('Offer grants to unblock sites', 'Steady progress, at a price.', { economy: { headroom: -2.5 } }, { delivery: { housing: 4 } }),
    c('Quietly lower the target', 'It does not stay quiet.', { polls: -1, trust: -2 }, { delivery: { housing: -5 } })
  ]),
  card('devolution', 'The Union', 'Holyrood demands a second referendum', 'The First Minister says your majority gives you no right to refuse.', [
    c('Offer more powers instead', 'The talks are dull, which is the point.', { trust: 1, party: -1 }, { patience: 4 }),
    c('Refuse flatly', 'Popular in England. Less so on the other side of the border.', { polls: 0.3, trust: -1 }),
    c('Agree to talks about a referendum', 'Your backbenches are aghast.', { polls: -1.2, partyMorale: -4 }, { patience: -6 })
  ]),
  card('economy', 'Economy', 'The forecasters downgrade growth', 'Your fiscal plans no longer add up on paper.', [
    c('Cut planned spending', 'Markets calm down. Ministers do not.', { trust: 0.5, partyMorale: -3, economy: { headroom: 3 } }, { delivery: { transport: -3, justice: -3 } }),
    c('Raise a tax you promised not to', 'The sums work. The promise is broken.', { polls: -1.5, trust: -2, economy: { headroom: 4 } }, { patience: -4 }),
    c('Borrow and wait for growth', 'Gilt traders make their feelings known.', { economy: { bondYield: 0.4, debt: 1.5 } }, { delivery: { economy: 1 } })
  ]),
  card('interview', 'Broadcast', 'A long interview on your first hundred promises', 'The producers have your manifesto open on the desk.', [
    c('Own the delays honestly', 'Viewers give you some credit.', { trust: 2, polls: -0.2 }),
    c('Recite your achievements', 'Fine, if a little wooden.', { media: 1, polls: 0.3 }),
    c('Attack the opposition instead', 'You are in government. It sounds odd.', { polls: -0.4, trust: -1.5 })
  ])
]

export const PARTNER_CARDS = [
  card('partner_demand', 'Coalition', 'Your partners want something in return', 'They are slipping in the polls and need a win of their own, or they say they cannot stay.', [
    c('Give them their bill', 'They are delighted. Some of your MPs are not.', { partyMorale: -3, economy: { headroom: -2 } }, { patience: 22 }),
    c('Offer a review and a ministry', 'Enough to keep them for now.', { partyMorale: -1 }, { patience: 8 }),
    c('Call their bluff', 'They stay in the room, barely.', { party: 2, polls: 0.3 }, { patience: -20 })
  ])
]
