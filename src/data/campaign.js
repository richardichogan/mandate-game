// The six weeks between Parliament being dissolved and polling day. One decision a week.
// `funds` is a share of what you have in the bank; `gov` moves the other side's support;
// `gamble` rolls against one of your skills and applies `win` or `lose`.
const c = (text, outcomeTxt, effect, extra = {}) => ({ text, outcomeTxt, effect, outcome: 'neutral', ...extra })

export const CAMPAIGN_WEEKS = [
  {
    key: 'launch',
    title: 'Manifesto launch',
    body: 'The cameras are waiting. What do you lead on?',
    choices: [
      c('One big, clear promise', 'It fits on a bus, and people can repeat it.', { polls: 1.2, vision: 2 }),
      c('A fully costed programme', 'Dry, but the economists cannot take it apart.', { trust: 3, polls: 0.3, economics: 2 }),
      c('Lead on what is wrong with the other lot', 'It lands, and it lowers the tone.', { polls: 0.4, trust: -2 }, { gov: -1.2 })
    ]
  },
  {
    key: 'map',
    title: 'Where the battle buses go',
    body: 'You cannot be everywhere. Set the strategy for your activists.',
    choices: [
      c('Pile into the closest seats', 'Your best organisers head for the marginals.', { funds: 0 }, { ground: 0.08, cost: 0.2 }),
      c('Go after seats nobody thinks you can win', 'A broad campaign with a little everywhere.', { polls: 1 }, { cost: 0.25 }),
      c('Run lean and keep the money', 'Cheap. Candidates grumble.', { partyMorale: -3 }, { cost: 0.03 })
    ]
  },
  {
    key: 'debate',
    title: 'The leaders’ debate',
    body: 'Two hours, live, and fifteen million watching.',
    choices: [
      c('Go for the jugular', '', {}, { gamble: { stat: 'charisma', win: { polls: 2.2, media: 2 }, winTxt: 'You land the line of the night.', lose: { polls: -1.4, trust: -2 }, loseTxt: 'It reads as bullying and the clip follows you for days.' } }),
      c('Stay calm and statesmanlike', 'No fireworks, no mistakes. You look ready.', { trust: 3, polls: 0.5 }),
      c('Send your deputy', 'The empty lectern gets more coverage than your deputy.', { polls: -1.8, trust: -2 })
    ]
  },
  {
    key: 'gaffe',
    title: 'One of your candidates is in trouble',
    body: 'Old posts have surfaced, and they are unpleasant. Nominations have closed.',
    choices: [
      c('Suspend them at once', 'One seat lost, the rest of the campaign saved.', { trust: 2, party: -1 }),
      c('Stand by them and apologise', 'It drags on for four days.', { polls: -1.2, trust: -2, party: 1 }),
      c('Say you have not seen the posts', '', {}, { gamble: { stat: 'media', win: { polls: 0 }, winTxt: 'The press moves on to something else.', lose: { polls: -2, trust: -4 }, loseTxt: 'Someone finds the video of you sharing one.' } })
    ]
  },
  {
    key: 'spend',
    title: 'The last big spend',
    body: 'The treasurer wants to know how much you are prepared to leave in the account.',
    choices: [
      c('Spend heavily on broadcast and social', 'You are on every screen in the country.', { polls: 1.8, media: 1 }, { cost: 0.5 }),
      c('Spend on doorsteps and lifts to the polls', 'Unseen by the press, felt on the day.', { polls: 0.4, partyMorale: 3 }, { cost: 0.3, ground: 0.05 }),
      c('Hold back', 'You will have money next week. You may not need it.', {})
    ]
  },
  {
    key: 'eve',
    title: 'The night before',
    body: 'One last message before the polls open.',
    choices: [
      c('Hope', 'You end on what the country could be.', { polls: 0.8, vision: 1 }),
      c('Time for a change', 'Short and blunt.', { polls: 0.4 }, { gov: -0.8 }),
      c('Safe hands', 'Reassurance, for the nervous.', { trust: 2, polls: 0.2 })
    ]
  }
]
