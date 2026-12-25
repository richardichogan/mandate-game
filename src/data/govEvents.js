// GOV_EVENTS: narrative entries representing things the government does
// independently of the player. Picked weekly with low probability in
// gameStore.advanceWeek(), not triggered by player choice.
// Shape: {id, kind: 'success'|'failure'|'scandal', headline, body, govPollsEffect, govTrustEffect}
export const GOV_EVENTS = [
  {
    id: 'gov_nhs_waiting_lists_fall',
    kind: 'success',
    headline: 'NHS waiting lists fall for second month running',
    body: 'New figures show hospital waiting lists have fallen for the second consecutive month, which ministers are calling proof their reform plan is working.',
    govPollsEffect: 1.2,
    govTrustEffect: 2
  },
  {
    id: 'gov_flagship_bill_collapses',
    kind: 'failure',
    headline: 'Flagship bill collapses in committee — blow to {pm}\'s authority',
    body: 'The government\'s flagship piece of legislation has been gutted in committee after a backbench rebellion, a major blow to {pm}\'s credibility.',
    govPollsEffect: -1.8,
    govTrustEffect: -3
  },
  {
    id: 'gov_minister_expenses_scandal',
    kind: 'scandal',
    headline: 'Cabinet minister resigns over expenses claims',
    body: 'A senior Cabinet minister has resigned after a newspaper investigation revealed irregular expenses claims stretching back years.',
    govPollsEffect: -2.5,
    govTrustEffect: -5
  },
  {
    id: 'gov_export_deal_signed',
    kind: 'success',
    headline: 'Major export deal signed with trading partner',
    body: 'The Trade Secretary has signed a major export deal expected to support thousands of jobs, a rare unambiguous win for the government.',
    govPollsEffect: 1.0,
    govTrustEffect: 1.5
  },
  {
    id: 'gov_rail_strikes_escalate',
    kind: 'failure',
    headline: 'Rail strikes escalate after talks break down',
    body: 'Talks between the government and rail unions have collapsed, with further strike action announced for the coming weeks.',
    govPollsEffect: -1.0,
    govTrustEffect: -2
  },
  {
    id: 'gov_special_adviser_leak',
    kind: 'scandal',
    headline: 'Leaked messages embarrass No.10 special adviser',
    body: 'Leaked WhatsApp messages from a senior special adviser have caused embarrassment, with mocking references to backbench MPs.',
    govPollsEffect: -1.2,
    govTrustEffect: -2.5
  },
  {
    id: 'gov_inflation_beats_forecast',
    kind: 'success',
    headline: 'Inflation falls faster than forecast — {chancellor} claims vindication',
    body: 'The latest inflation figures have come in below forecasts, giving {chancellor} a rare piece of unambiguously good economic news.',
    govPollsEffect: 1.5,
    govTrustEffect: 2
  },
  {
    id: 'gov_housing_target_missed',
    kind: 'failure',
    headline: 'Government set to miss housebuilding target',
    body: 'Official projections show the government is on track to fall well short of its flagship housebuilding target this Parliament.',
    govPollsEffect: -1.3,
    govTrustEffect: -2
  },
  {
    id: 'gov_donor_access_row',
    kind: 'scandal',
    headline: 'Row erupts over donor access to ministers',
    body: 'Newspapers report that a major party donor secured private dinners with senior ministers shortly before winning a public contract.',
    govPollsEffect: -1.5,
    govTrustEffect: -3
  },
  {
    id: 'gov_apprenticeship_scheme_launch',
    kind: 'success',
    headline: 'New apprenticeship scheme launches to praise',
    body: 'A new national apprenticeship scheme has launched, winning cross-party praise from business groups and unions alike.',
    govPollsEffect: 0.8,
    govTrustEffect: 1.5
  },
  {
    id: 'gov_border_backlog_grows',
    kind: 'failure',
    headline: 'Asylum processing backlog grows again',
    body: 'New Home Office figures show the asylum processing backlog has grown for the third straight quarter, despite repeated promises to clear it.',
    govPollsEffect: -1.4,
    govTrustEffect: -2.5
  },
  {
    id: 'gov_whip_bullying_allegations',
    kind: 'scandal',
    headline: 'Bullying allegations levelled at chief whip',
    body: 'Several backbench MPs have made formal complaints alleging bullying behaviour by the chief whip\'s office.',
    govPollsEffect: -1.0,
    govTrustEffect: -2
  },
  {
    id: 'gov_energy_bills_support',
    kind: 'success',
    headline: 'Government extends energy bill support scheme',
    body: 'Ministers have announced an extension to the energy bill support scheme ahead of winter, drawing relief from campaigners.',
    govPollsEffect: 1.1,
    govTrustEffect: 2
  },
  {
    id: 'gov_defence_procurement_overrun',
    kind: 'failure',
    headline: 'Defence procurement project massively over budget',
    body: 'A National Audit Office report finds a major defence procurement project is years late and billions over budget.',
    govPollsEffect: -1.6,
    govTrustEffect: -2.5
  },
  {
    id: 'gov_lobbying_revelations',
    kind: 'scandal',
    headline: 'Former minister faces lobbying investigation',
    body: 'A former Cabinet minister is under investigation over undeclared lobbying work for a firm he previously regulated.',
    govPollsEffect: -1.8,
    govTrustEffect: -3.5
  },
  {
    id: 'gov_skills_funding_boost',
    kind: 'success',
    headline: 'Skills funding boost announced for colleges',
    body: 'The Education Secretary has announced a significant funding boost for further education colleges, welcomed by sector leaders.',
    govPollsEffect: 0.7,
    govTrustEffect: 1.2
  },
  {
    id: 'gov_court_backlog_criticised',
    kind: 'failure',
    headline: 'Court backlog criticised by senior judges',
    body: 'Senior judges have publicly criticised the government over a record backlog of criminal court cases.',
    govPollsEffect: -1.1,
    govTrustEffect: -2
  },
  {
    id: 'gov_junior_minister_resigns_principle',
    kind: 'failure',
    headline: 'Junior minister resigns over policy disagreement',
    body: 'A junior minister has resigned, citing irreconcilable disagreement with the direction of government policy.',
    govPollsEffect: -0.9,
    govTrustEffect: -1.8
  }
]
