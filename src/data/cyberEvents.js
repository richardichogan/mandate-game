// CYBER_EVENTS: cyber-crime/cyber-security incident cards, same shape as
// data/events.js's EVENTS so they slot into the existing pendingEvents/EventCard
// machinery with no new UI work. Drawn weekly at a small probability alongside
// the existing EVENTS draw (see gameStore.js advanceWeek()), de-duplicated via
// G.usedCyberEventIds.
// Shape: {id, kind: 'state'|'criminal', tag, tagBg, tagColor, title, body, choices}
export const CYBER_EVENTS = [
  {
    id: 'cyber_nhs_state_attack',
    kind: 'state',
    tag: 'CYBER ATTACK',
    tagBg: '#A32D2D',
    tagColor: '#ffffff',
    title: 'NHS systems targeted by suspected state-sponsored cyber attack',
    body: 'Hospital trusts across the country report disrupted IT systems after a sophisticated intrusion that security officials say bears the hallmarks of a hostile state actor.',
    choices: [
      {
        text: 'Demand an urgent national cyber-resilience review',
        effect: { polls: 0.6, trust: 2, economics: -1 },
        outcome: 'positive',
        outcomeTxt: 'Your call for resilience investment was welcomed amid public alarm.'
      },
      {
        text: 'Call for calm while the incident is investigated',
        effect: { polls: 0.1, trust: 1 },
        outcome: 'neutral',
        outcomeTxt: 'The measured tone avoided panic but offered little reassurance.'
      },
      {
        text: 'Accuse the government of leaving critical systems exposed',
        effect: { polls: 0.5, trust: -1, media: 1 },
        outcome: 'neutral',
        outcomeTxt: 'The attack scored points but was seen by some as opportunistic.'
      }
    ]
  },
  {
    id: 'cyber_power_grid_probe',
    kind: 'state',
    tag: 'CYBER ATTACK',
    tagBg: '#A32D2D',
    tagColor: '#ffffff',
    title: 'Foreign hackers probe national power grid systems',
    body: 'Intelligence agencies confirm sustained probing of energy infrastructure control systems by a foreign state-linked group, raising fears of a future blackout attack.',
    choices: [
      {
        text: 'Back emergency funding to harden critical infrastructure',
        effect: { polls: 0.5, trust: 2, economics: -1 },
        outcome: 'positive',
        outcomeTxt: 'The proactive stance was praised by security experts.'
      },
      {
        text: 'Press for international consequences against the hostile state',
        effect: { polls: 0.4, media: 1 },
        outcome: 'neutral',
        outcomeTxt: 'The tough rhetoric played well domestically but achieved little practically.'
      },
      {
        text: 'Avoid public comment to prevent escalating tensions',
        effect: { polls: -0.3, media: -1 },
        outcome: 'negative',
        outcomeTxt: 'Your silence was criticised as weak in the face of a clear threat.'
      }
    ]
  },
  {
    id: 'cyber_election_interference',
    kind: 'state',
    tag: 'CYBER ATTACK',
    tagBg: '#A32D2D',
    tagColor: '#ffffff',
    title: 'Evidence emerges of foreign interference targeting voter databases',
    body: 'Security services confirm an attempted intrusion into electoral roll systems, fuelling concerns about the integrity of the democratic process.',
    choices: [
      {
        text: 'Call for a cross-party security summit on election integrity',
        effect: { polls: 0.5, trust: 2 },
        outcome: 'positive',
        outcomeTxt: 'The statesmanlike call for unity was well received.'
      },
      {
        text: 'Demand the government publish a full account of the breach',
        effect: { polls: 0.4, media: 1, trust: -1 },
        outcome: 'neutral',
        outcomeTxt: 'The demand generated coverage but drew accusations of point-scoring.'
      },
      {
        text: 'Play down the threat to avoid undermining public confidence',
        effect: { polls: -0.4, trust: -1 },
        outcome: 'negative',
        outcomeTxt: 'Downplaying the breach was later seen as a misjudgement.'
      }
    ]
  },
  {
    id: 'cyber_defence_contractor_breach',
    kind: 'state',
    tag: 'CYBER ATTACK',
    tagBg: '#A32D2D',
    tagColor: '#ffffff',
    title: 'Defence contractor breach exposes sensitive procurement data',
    body: 'A major defence contractor has confirmed a breach exposing sensitive procurement and personnel data, with state-linked actors suspected.',
    choices: [
      {
        text: 'Push for tighter cyber standards across defence suppliers',
        effect: { polls: 0.4, trust: 1, economics: -1 },
        outcome: 'positive',
        outcomeTxt: 'The push for stronger standards was welcomed across the security establishment.'
      },
      {
        text: 'Call for an independent inquiry into the breach',
        effect: { polls: 0.2, trust: 1 },
        outcome: 'neutral',
        outcomeTxt: 'The call for scrutiny was noted but generated limited momentum.'
      },
      {
        text: 'Use the breach to attack the government\'s procurement record',
        effect: { polls: 0.5, media: 1, trust: -1 },
        outcome: 'neutral',
        outcomeTxt: 'The attack landed with your base but was seen as exploiting a security matter.'
      }
    ]
  },
  {
    id: 'cyber_ransomware_councils',
    kind: 'criminal',
    tag: 'RANSOMWARE',
    tagBg: '#BA7517',
    tagColor: '#ffffff',
    title: 'Ransomware attack cripples local council services',
    body: 'A criminal ransomware gang has taken several local councils offline, disrupting benefits payments and council tax systems for thousands of residents.',
    choices: [
      {
        text: 'Demand emergency support for affected residents',
        effect: { polls: 0.6, trust: 2, economics: -1 },
        outcome: 'positive',
        outcomeTxt: 'The call for support was well received by affected communities.'
      },
      {
        text: 'Call for councils to boost cyber-security investment',
        effect: { polls: 0.2, trust: 1 },
        outcome: 'neutral',
        outcomeTxt: 'The sensible call drew modest approval but little immediate relief.'
      },
      {
        text: 'Blame years of underfunded local IT infrastructure',
        effect: { polls: 0.4, media: 1, trust: -1 },
        outcome: 'neutral',
        outcomeTxt: 'The attack scored political points but offered no immediate fix.'
      }
    ]
  },
  {
    id: 'cyber_donor_database_breach',
    kind: 'criminal',
    tag: 'DATA BREACH',
    tagBg: '#BA7517',
    tagColor: '#ffffff',
    title: 'Your own donor database breached by criminal hackers',
    body: 'Your party\'s donor database has been breached by a criminal hacking group demanding a ransom, with donor names and contact details at risk of exposure.',
    choices: [
      {
        text: 'Disclose the breach immediately and notify donors',
        effect: { polls: -0.2, trust: 3, party: -1 },
        outcome: 'positive',
        outcomeTxt: 'The transparent handling limited reputational damage, though some donors were unsettled.'
      },
      {
        text: 'Quietly investigate before making any public statement',
        effect: { polls: -0.5, trust: -2, media: -1 },
        outcome: 'negative',
        outcomeTxt: 'News of the delay leaked, and the cover-up framing did more damage than the breach itself.'
      },
      {
        text: 'Pay the ransom quietly to avoid public exposure',
        effect: { polls: -0.3, trust: -1, funds: -150000 },
        outcome: 'negative',
        outcomeTxt: 'The quiet payment bought temporary cover, but rumours began circulating regardless.'
      }
    ]
  },
  {
    id: 'cyber_hospital_ransomware',
    kind: 'criminal',
    tag: 'RANSOMWARE',
    tagBg: '#BA7517',
    tagColor: '#ffffff',
    title: 'Hospital trust hit by ransomware, surgeries cancelled',
    body: 'A major hospital trust has cancelled hundreds of operations after a criminal ransomware attack locked staff out of patient record systems.',
    choices: [
      {
        text: 'Demand the NHS receive emergency cyber-resilience funding',
        effect: { polls: 0.7, trust: 2, economics: -1 },
        outcome: 'positive',
        outcomeTxt: 'The call for urgent investment resonated strongly with worried patients.'
      },
      {
        text: 'Call for a review of NHS IT contracts and suppliers',
        effect: { polls: 0.2, trust: 1 },
        outcome: 'neutral',
        outcomeTxt: 'The measured response was respected but lacked urgency for some.'
      },
      {
        text: 'Blame the government for chronic NHS IT underinvestment',
        effect: { polls: 0.5, media: 1, trust: -1 },
        outcome: 'neutral',
        outcomeTxt: 'The attack scored points but was seen by some as exploiting a patient-safety crisis.'
      }
    ]
  },
  {
    id: 'cyber_business_email_fraud',
    kind: 'criminal',
    tag: 'CYBER FRAUD',
    tagBg: '#BA7517',
    tagColor: '#ffffff',
    title: 'Wave of business email fraud hits small firms nationwide',
    body: 'Criminal gangs running sophisticated business email compromise scams have defrauded thousands of small businesses of significant sums in recent weeks.',
    choices: [
      {
        text: 'Call for a national small-business cyber-fraud support fund',
        effect: { polls: 0.5, trust: 1, economics: -1 },
        outcome: 'positive',
        outcomeTxt: 'Small business groups welcomed the proposed support fund.'
      },
      {
        text: 'Urge banks to strengthen fraud detection systems',
        effect: { polls: 0.2, economics: 1 },
        outcome: 'neutral',
        outcomeTxt: 'The call for bank action was reasonable but generated little immediate relief.'
      },
      {
        text: 'Criticise law enforcement for failing to pursue cyber-criminals',
        effect: { polls: 0.3, media: 1, trust: -1 },
        outcome: 'neutral',
        outcomeTxt: 'The criticism of policing drew mixed reactions, with some defending stretched resources.'
      }
    ]
  },
  {
    id: 'cyber_critical_infra_extortion',
    kind: 'criminal',
    tag: 'RANSOMWARE',
    tagBg: '#BA7517',
    tagColor: '#ffffff',
    title: 'Criminal gang extorts water utility over threatened system shutdown',
    body: 'A criminal hacking group claims to have breached a regional water utility\'s control systems, threatening disruption unless a large ransom is paid.',
    choices: [
      {
        text: 'Back a firm no-ransom-payment policy for critical infrastructure',
        effect: { polls: 0.4, trust: 2 },
        outcome: 'positive',
        outcomeTxt: 'The principled stance was praised by security officials, despite the operational risk.'
      },
      {
        text: 'Call for emergency government support to resolve the situation',
        effect: { polls: 0.3, trust: 1, economics: -1 },
        outcome: 'neutral',
        outcomeTxt: 'The intervention was welcomed cautiously, though questions remained over cost.'
      },
      {
        text: 'Avoid commenting on an ongoing law enforcement matter',
        effect: { polls: -0.3, media: -1 },
        outcome: 'negative',
        outcomeTxt: 'Your silence was filled by critics demanding a clearer response.'
      }
    ]
  }
]
