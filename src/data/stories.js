// Stories run over several months. Each decision picks what happens next, so the same opening can
// end very differently. A choice is: [button, what happens, effect, options].
// mode is 'opp', 'gov' or 'any'; earned stories exist because of something you did and jump the queue.
// Options: go (next step, or weighted [[chance, step], ...]), wait (weeks), end (how it finished),
// need ({ stat: level }), cost (party funds), sack, loyalty, flag, delivery, patience, rebels.
// {name} {role} = a member of your front bench, {seat} = a constituency, {exile} = someone you sacked.

export const STORIES = [
  {
    id: 'donor', title: 'The donor', art: 'SCANDAL', mode: 'opp',
    steps: {
      start: { tag: 'Money', title: 'A very generous offer', body: 'A property developer offers the largest donation your party has ever had. He has a planning dispute in {seat} and a long memory for favours.', choices: [
        ['Take the money', 'The cheque clears. So, eventually, will the questions.', { funds: 600000 }, { go: [[0.75, 'leak'], [0.25, 'quiet']], wait: 16 }],
        ['Take it, and publish every meeting', 'He gives less when he learns it will all be public.', { funds: 250000, trust: 1 }, { go: 'quiet', wait: 14 }],
        ['Turn him down', 'He takes his money to a rival and tells people you were rude about it.', { trust: 2, party: -1 }, { end: 'You turned the money down' }]
      ] },
      leak: { tag: 'Scandal', title: 'The developer\'s diary', body: 'A Sunday paper has his diary. It shows three dinners with your people in the month before your party spoke up on the {seat} scheme.', choices: [
        ['Return every penny today', 'Expensive, and it mostly stops the bleeding.', { funds: -600000, trust: -1, polls: -0.5 }, { end: 'You returned the money' }],
        ['Order an independent inquiry', 'You buy time. The inquiry will report when it reports.', { polls: -0.8, trust: -1 }, { go: 'inquiry', wait: 12 }],
        ['Say no rules were broken', 'True, and nobody cares that it is true.', { polls: -1.5, trust: -4 }, { go: [[0.6, 'police'], [0.4, 'faded']], wait: 8 }]
      ] },
      inquiry: { tag: 'Scandal', title: 'The inquiry reports', body: 'No rules broken, it says, but "a serious failure of judgement" by people close to {name}, your {role}.', choices: [
        ['{name} takes responsibility and goes', 'A clean break. The party notices who paid the price.', { trust: 3, partyMorale: -3 }, { sack: true, end: 'Your frontbencher carried the can' }],
        ['Take responsibility yourself', 'Unusual in politics. Some people rather respect it.', { trust: 4, polls: -0.8, partyMorale: 2 }, { loyalty: 20, end: 'You took the blame yourself' }],
        ['Welcome the finding that no rules were broken', 'You read out half the report. Others read out the rest.', { trust: -3, polls: -0.6 }, { end: 'You never quite shook it off' }]
      ] },
      police: { tag: 'Scandal', title: 'The police take an interest', body: 'Officers have asked for your treasurer\'s records. Every interview now starts here.', choices: [
        ['Hand over everything and step back the treasurer', 'Months of grind, then no further action.', { trust: 1, polls: -0.8, funds: -80000 }, { end: 'Cleared, eventually and expensively' }],
        ['Call it politically motivated', 'Your members cheer. Everyone else winces.', { partyMorale: 4, trust: -5, polls: -1 }, { end: 'You picked a fight with the police and lost' }]
      ] },
      faded: { tag: 'Money', title: 'He wants something back', body: 'The press have moved on. The developer has not. He would like your public support for the {seat} scheme.', choices: [
        ['Refuse him', 'He goes quietly, for now.', { trust: 2, party: 1 }, { end: 'You did not pay the favour' }],
        ['Support the scheme', 'He is pleased. Residents are organising.', { funds: 200000, trust: -3, blocs: { homeowners: -3, business: 2 } }, { end: 'You paid the favour' }]
      ] },
      quiet: { tag: 'Money', title: 'He would like a word', body: 'No scandal, so far. The developer now wants your public support for his {seat} scheme, which would build 900 homes on a playing field.', choices: [
        ['Back the homes on their merits', 'You make the argument for building and take the flak openly.', { economics: 2, blocs: { renters: 4, homeowners: -3 } }, { end: 'You backed the homes in the open' }],
        ['Oppose the scheme', 'He will not be calling again.', { trust: 2, funds: -50000, blocs: { homeowners: 2 } }, { end: 'You bit the hand that fed you' }]
      ] }
    }
  },
  {
    id: 'works', title: 'The works at {seat}', art: 'FOLLOW', mode: 'opp',
    steps: {
      start: { tag: 'Jobs', title: 'Closure announced at {seat}', body: 'The town\'s biggest employer says 1,100 jobs will go by autumn. The workers have asked to see you.', choices: [
        ['Go there and promise to fight', 'You meet them at the gate. They will remember that you came.', { polls: 0.5, funds: -20000 }, { go: 'plan', wait: 8, flag: 'promised_works' }],
        ['Send {name}', 'A capable visit that nobody films.', { trust: 0.3 }, { go: 'cold', wait: 10 }],
        ['Say the market must decide', 'Honest, and brutal on local radio.', { economics: 1, polls: -0.6, blocs: { business: 3, renters: -3 } }, { end: 'You left the town to the market' }]
      ] },
      plan: { tag: 'Jobs', title: 'They want a plan, not a visit', body: 'The shop stewards say warm words are running out. A rescue needs a buyer, and a buyer needs a serious offer on energy costs.', choices: [
        ['Publish a costed rescue plan', 'Dull, detailed and hard to knock down.', { economics: 2, funds: -60000 }, { need: { economics: 50 }, go: [[0.7, 'saved'], [0.3, 'shut']], wait: 14 }],
        ['Demand the government nationalise it', 'A clear line that costs you with employers.', { partyMorale: 3, blocs: { public_sector: 4, business: -5 } }, { go: [[0.4, 'saved'], [0.6, 'shut']], wait: 12 }],
        ['Lead a march to Westminster', 'Big crowds and very good pictures.', { polls: 0.8, funds: -40000 }, { go: [[0.3, 'saved'], [0.7, 'shut']], wait: 10 }]
      ] },
      saved: { tag: 'Jobs', title: 'A buyer signs', body: 'A buyer will keep 800 of the jobs, and says your proposals made the difference. Ministers say it was them.', choices: [
        ['Let the workers tell the story', 'They do it better than you could.', { polls: 1.5, trust: 3 }, { end: 'You helped save the works' }],
        ['Claim the win yourself', 'You get the credit and a little of the smirk that comes with it.', { polls: 1.8, trust: -0.5, media: 2 }, { end: 'You claimed the rescue' }]
      ] },
      shut: { tag: 'Jobs', title: 'The last shift', body: 'No buyer came. The gates close on Friday and the cameras want to know what your promise was worth.', choices: [
        ['Be there and say you fell short', 'Painful and decent.', { trust: 2.5, polls: -0.3 }, { end: 'The works closed, and you stood there' }],
        ['Blame ministers and move on', 'Partly fair. The town hears the second half.', { polls: 0.2, trust: -2.5, blocs: { renters: -2 } }, { end: 'The works closed, and you moved on' }]
      ] },
      cold: { tag: 'Jobs', title: 'Your rival got there first', body: 'Another party leader has spent the week in {seat}. A steward says on television that you could not be bothered.', choices: [
        ['Go now, without cameras', 'Late, but people hear about it.', { trust: 1, polls: -0.2 }, { end: 'You turned up late' }],
        ['Attack your rival for exploiting the town', 'It sounds exactly as it is.', { polls: -0.8, trust: -1.5 }, { end: 'You argued about who cared more' }]
      ] }
    }
  },
  {
    id: 'messages', title: 'The group chat', art: 'SCANDAL', mode: 'any',
    steps: {
      start: { tag: 'Scandal', title: 'Screenshots', body: 'A group chat run by aides to {name}, your {role}, has leaked. It is rude about colleagues and worse about some voters.', choices: [
        ['Suspend the aides today', 'Quick. Someone in the chat feels hard done by.', { trust: 1, party: -1 }, { go: [[0.6, 'second'], [0.4, 'over']], wait: 5 }],
        ['Wait for the full facts', 'A week of "why has nothing happened?"', { polls: -0.6, trust: -1.5 }, { go: 'second', wait: 3 }],
        ['Call it private banter', 'The word banter leads every bulletin.', { polls: -1.5, trust: -3, partyMorale: -2 }, { go: 'second', wait: 3 }]
      ] },
      over: { tag: 'Media', title: 'It blows over', body: 'No more screenshots appear. {name} thanks you for not making it worse.', choices: [
        ['Use it to set a proper code of conduct', 'Unexciting, and it will save you one day.', { party: 3, trust: 1 }, { loyalty: 8, end: 'Dealt with quickly' }],
        ['Say nothing more', 'Least said.', { media: 1 }, { end: 'It faded' }]
      ] },
      second: { tag: 'Scandal', title: 'A second batch', body: 'More messages. This time {name} is in them, laughing along.', choices: [
        ['Sack {name}', 'It ends the story and starts a grievance.', { trust: 3, partyMorale: -3 }, { sack: true, end: 'You sacked a frontbencher over the chat' }],
        ['Make {name} apologise and stay', 'Loyalty repaid, at a price.', { polls: -0.8, trust: -2, party: 2 }, { loyalty: 20, go: 'repaid', wait: 20 }],
        ['Deny the messages are real', 'They are real.', { polls: -2.5, trust: -6 }, { sack: true, end: 'You denied it, then had to sack them anyway' }]
      ] },
      repaid: { tag: 'Follow up', title: '{name} remembers', body: 'You stood by {name} when it was costly. Now a plot against you is forming and they have the names.', choices: [
        ['Hear them out and move first', 'The plot dies before it has a leader.', { party: 4, partyMorale: 4 }, { rebels: 10, end: 'Your loyalty was returned' }],
        ['Refuse to listen to gossip', 'Very high minded. The plot carries on.', { trust: 1, partyMorale: -4 }, { rebels: -8, end: 'You ignored the warning' }]
      ] }
    }
  },
  {
    id: 'defector', title: 'The defector', art: 'STRATEGIC', mode: 'opp', when: (G) => G.polls >= 10,
    steps: {
      start: { tag: 'Strategic', title: 'An MP wants to cross the floor', body: 'A government backbencher, the MP for {seat}, will join you. They are talented, ambitious and said unkind things about you last year.', choices: [
        ['Welcome them with a press conference', 'A very good day.', { polls: 1.2, media: 1, partyMorale: -2 }, { go: [[0.5, 'ambition'], [0.5, 'past']], wait: 14 }],
        ['Ask them to fight a by-election first', 'They think about it for a long time.', { trust: 2 }, { go: [[0.5, 'fought'], [0.5, 'walked']], wait: 10 }],
        ['Say no', 'Your loyalists are delighted.', { party: 3, partyMorale: 2 }, { end: 'You kept the door shut' }]
      ] },
      ambition: { tag: 'Rebellion', title: 'The new arrival wants a job', body: 'They expect a front bench role, specifically the one {name} holds.', choices: [
        ['Give them the job', 'A sharper front bench and a furious colleague.', { polls: 0.6, party: -3, partyMorale: -4 }, { sack: true, end: 'The defector took a top job' }],
        ['Make them wait their turn', 'They brief against you, mildly.', { party: 2, polls: -0.3 }, { rebels: -5, end: 'The defector is still waiting' }]
      ] },
      past: { tag: 'Scandal', title: 'Old speeches', body: 'Their past votes are everywhere, including several for things you campaign against.', choices: [
        ['Say people are allowed to change their minds', 'It works better than you feared.', { trust: 1, vision: 1 }, { end: 'You rode out their record' }],
        ['Distance yourself from them', 'You look as though you did not check.', { polls: -0.8, trust: -1.5 }, { end: 'You recruited them, then disowned them' }]
      ] },
      fought: { tag: 'Election result', title: 'They hold the seat', body: 'Against expectations they win {seat} under your colours.', choices: [
        ['Say it shows the country is moving', 'For one week, it does look that way.', { polls: 2, partyMorale: 6, funds: -80000 }, { end: 'The defector won their by-election' }]
      ] },
      walked: { tag: 'Media', title: 'They go elsewhere', body: 'They have joined another party, which asked for no by-election.', choices: [
        ['Point out who kept their principles', 'A small point, well made.', { trust: 1.5 }, { end: 'They would not face the voters' }]
      ] }
    }
  },
  {
    id: 'uturn', title: 'Your words come back', art: 'MEDIA', mode: 'opp', earned: true, when: (G) => G.flags?.uturn,
    steps: {
      start: { tag: 'Media', title: 'A tale of two leaders', body: 'A broadcaster has cut together your old pledge and your new one on {uturn}. It is very well edited.', choices: [
        ['Say the facts changed and explain how', 'Some viewers accept it.', { trust: 0.5 }, { need: { media: 45 }, end: 'You explained your change of mind' }],
        ['Admit you got it wrong', 'Rare enough to be news.', { trust: 2, polls: -0.4, partyMorale: -2 }, { end: 'You admitted the mistake' }],
        ['Insist nothing has changed', 'They play the clip again.', { polls: -1.2, trust: -3.5 }, { go: 'haunt', wait: 16 }]
      ] },
      haunt: { tag: 'Media', title: 'The clip will not die', body: 'Every time you make a promise, someone posts it.', choices: [
        ['Make a speech about what you will not change', 'It steadies things.', { trust: 2, vision: 2, funds: -30000 }, { end: 'You drew a line' }],
        ['Laugh at yourself in the chamber', 'It takes the sting out.', { media: 3, polls: 0.3 }, { need: { charisma: 55 }, end: 'You joked your way out' }],
        ['Ignore it', 'It follows you for months.', { polls: -0.6, partyMorale: -2 }, { end: 'It stuck to you' }]
      ] }
    }
  },
  {
    id: 'split', title: 'The breakaway', art: 'REBELLION', mode: 'opp', when: (G) => G.weeksElapsed > 40 && (G.partyMorale ?? 60) < 68,
    steps: {
      start: { tag: 'Rebellion', title: 'Twelve names on a letter', body: 'A group says the party has lost its way. {name}, your {role}, has not signed it, but has not condemned it either.', choices: [
        ['Invite them in and give ground', 'The letter stays in a drawer.', { party: 2, vision: -2 }, { rebels: 8, go: 'price', wait: 18 }],
        ['Dare them to leave', 'Your supporters love it. So does the news.', { polls: 0.3, partyMorale: -4 }, { go: [[0.5, 'leave'], [0.5, 'fold']], wait: 8 }],
        ['Work on {name} privately', 'A long dinner and a difficult conversation.', { party: 1 }, { need: { party: 55 }, loyalty: 15, go: 'fold', wait: 8 }]
      ] },
      price: { tag: 'Rebellion', title: 'They want more', body: 'Having got one concession, the group would like another: a veto over the manifesto.', choices: [
        ['Refuse', 'They grumble but stay.', { party: 2, vision: 2 }, { rebels: -6, end: 'You drew the line at a veto' }],
        ['Agree', 'Peace, of a kind. Voters notice the muddle.', { polls: -1, vision: -4, partyMorale: 3 }, { rebels: 12, end: 'The rebels got their veto' }]
      ] },
      leave: { tag: 'Rebellion', title: 'They walk', body: 'Seven go, on a Monday morning, to form a new group. They want your donors.', choices: [
        ['Say good riddance', 'A cleaner party and a smaller one.', { polls: -1.5, party: 4, vision: 3, funds: -100000 }, { end: 'The party split' }],
        ['Say the door stays open', 'Gracious. Two drift back.', { polls: -1, trust: 1.5, funds: -50000 }, { end: 'The party split, and you left the door open' }]
      ] },
      fold: { tag: 'Follow up', title: 'The rebellion collapses', body: 'Without a leader, the group falls to arguing among itself.', choices: [
        ['Be generous in victory', 'People remember who was kind.', { partyMorale: 6, trust: 1 }, { rebels: 6, end: 'You saw off the rebellion' }],
        ['Take the whip from the ringleader', 'Nobody will try that again soon.', { party: 3, partyMorale: -3 }, { rebels: -4, end: 'You made an example' }]
      ] }
    }
  },
  {
    id: 'rail', title: 'The rail dispute', art: 'FOLLOW', mode: 'gov',
    steps: {
      start: { tag: 'Strikes', title: 'Rail unions vote to strike', body: 'A four to one ballot. The first stoppage falls in exam week.', choices: [
        ['Open talks with money on the table', 'The dates are suspended.', { economy: { headroom: -1 } }, { go: 'talks', wait: 5 }],
        ['Bring in minimum service rules', 'Your backbenches cheer. The unions dig in.', { polls: 0.5, blocs: { business: 3, public_sector: -4 } }, { go: 'escalate', wait: 6 }],
        ['Leave it to the operators', 'The operators are not in a position to do anything.', { polls: -0.8 }, { delivery: { transport: -4 }, go: 'escalate', wait: 5 }]
      ] },
      talks: { tag: 'Strikes', title: 'An offer is close', body: 'The union will accept slightly less than inflation if ticket office closures are scrapped. The Treasury hates both.', choices: [
        ['Sign it', 'Trains run. Other unions take careful notes.', { polls: 0.4, economy: { headroom: -1.5 } }, { delivery: { transport: 5 }, go: 'queue', wait: 14 }],
        ['Hold out for changes to working practices', 'Better value if it lands.', { economics: 1 }, { go: [[0.5, 'won'], [0.5, 'escalate']], wait: 7 }]
      ] },
      escalate: { tag: 'Strikes', title: 'The country stops', body: 'Three days a week, indefinitely. Hospitality says it is losing millions and {name}, your {role}, wants to know the plan.', choices: [
        ['Settle now', 'Expensive, and it looks like a retreat.', { polls: -0.8, economy: { headroom: -2.5 } }, { delivery: { transport: 3 }, end: 'You settled after the chaos' }],
        ['Sit it out', 'It becomes a test of nerve.', { polls: -0.8, economy: { growth: -0.2 } }, { delivery: { transport: -6 }, go: [[0.55, 'won'], [0.45, 'lost']], wait: 8 }],
        ['Appeal to passengers in a national broadcast', 'You make the case directly.', { media: 2 }, { need: { charisma: 55 }, go: [[0.75, 'won'], [0.25, 'lost']], wait: 6 }]
      ] },
      won: { tag: 'Strikes', title: 'The union blinks', body: 'Members vote to accept reform in return for job guarantees.', choices: [
        ['Be magnanimous', 'You look like a government.', { polls: 1.2, trust: 3, economics: 2 }, { delivery: { transport: 6 }, end: 'You won the rail dispute' }],
        ['Declare victory over the unions', 'Red meat now, a harder winter later.', { polls: 1.6, partyMorale: 4, blocs: { public_sector: -6 } }, { delivery: { transport: 3 }, end: 'You won, and said so loudly' }]
      ] },
      lost: { tag: 'Strikes', title: 'Your own side gives way', body: 'Backbenchers in commuter seats say they will vote with the opposition unless this ends.', choices: [
        ['Climb down', 'Humiliating, but the trains run.', { polls: -1.5, trust: -2, economy: { headroom: -2 } }, { delivery: { transport: 3 }, end: 'You lost the rail dispute' }],
        ['Sack {name} and settle', 'Someone had to wear it.', { polls: -0.8, partyMorale: -3, economy: { headroom: -2 } }, { sack: true, end: 'A minister paid for the strikes' }]
      ] },
      queue: { tag: 'Strikes', title: 'The nurses would like the same', body: 'Your rail deal is now the floor for every pay claim in the public sector.', choices: [
        ['Find the money', 'Peace across the services, and a hole in the plans.', { polls: 0.5, economy: { headroom: -3, inflation: 0.2 } }, { delivery: { health: 5 }, end: 'One settlement became five' }],
        ['Say rail was a special case', 'Nurses are not persuaded.', { polls: -1, trust: -1 }, { delivery: { health: -5 }, end: 'You drew the line at nurses' }]
      ] }
    }
  },
  {
    id: 'energy', title: 'The price shock', art: 'FOREIGN', mode: 'gov',
    steps: {
      start: { tag: 'Geopolitics', title: 'Gas doubles in a month', body: 'A conflict abroad has choked supply. Bills will jump in January.', choices: [
        ['Cap bills for everyone', 'Relief now, on borrowed money.', { polls: 1, economy: { headroom: -4, debt: 1, inflation: -0.3 } }, { go: 'capcost', wait: 16 }],
        ['Target help at those who need it', 'Fairer and much harder to explain.', { trust: 1, economics: 1, economy: { headroom: -1.5 } }, { go: 'winter', wait: 12 }],
        ['Ride it out', 'The Treasury is happy. Nobody else is.', { polls: -1, economy: { inflation: 1 } }, { go: 'winter', wait: 10 }]
      ] },
      capcost: { tag: 'Geopolitics', title: 'The cap has no end date', body: 'Prices have not fallen and the gilt market is asking how long you can pay.', choices: [
        ['Taper it and say why', 'Grown up, unpopular.', { polls: -0.8, trust: 2, economy: { headroom: 1.5, bondYield: -0.2 } }, { go: 'build', wait: 14 }],
        ['Keep it going', 'Popular until the markets decide otherwise.', { polls: 0.6, economy: { headroom: -3, bondYield: 0.5 } }, { go: [[0.5, 'markets'], [0.5, 'build']], wait: 10 }],
        ['Windfall tax on producers', 'It pays for much of it. Investment plans are shelved.', { polls: 0.5, economy: { headroom: 2.5 }, blocs: { business: -5 } }, { go: 'build', wait: 14 }]
      ] },
      winter: { tag: 'NHS crisis', title: 'Cold homes, full wards', body: 'Doctors are linking admissions to unheated houses. A pensioner\'s case is on every front page.', choices: [
        ['Emergency payments, this week', 'Late but it helps.', { polls: -0.2, economy: { headroom: -2 } }, { delivery: { welfare: 3, health: 2 }, go: 'build', wait: 14 }],
        ['Open warm banks and publish advice', 'It reads as a government telling people to wear jumpers.', { polls: -1.5, trust: -2.5 }, { delivery: { welfare: -5, health: -3 }, end: 'The cold winter stuck to you' }]
      ] },
      markets: { tag: 'Your Budget', title: 'The pound falls off a ledge', body: 'Gilts are selling. The Bank wants to know your plan by Monday.', choices: [
        ['Reverse course in an emergency statement', 'The markets calm. Your reputation takes longer.', { polls: -2, trust: -2, economy: { headroom: 3, bondYield: -0.6 } }, { end: 'The markets forced your hand' }],
        ['Sack {name} and reverse course', 'A head on a plate, and calm.', { polls: -1.2, partyMorale: -4, economy: { headroom: 3, bondYield: -0.6 } }, { sack: true, end: 'A minister took the fall for the markets' }],
        ['Tell the markets to calm down', 'They decline.', { polls: -3, trust: -5, economy: { bondYield: 0.8, interestRate: 0.75 } }, { end: 'You argued with the bond market' }]
      ] },
      build: { tag: 'Geopolitics', title: 'Never again, you said', body: 'The crisis has eased. There is a brief window to fix why it hurt so much.', choices: [
        ['Fund home insulation and new power', 'Nothing to cut a ribbon on this year. It pays back.', { vision: 3, trust: 1.5, economy: { headroom: -2.5, growth: 0.3 } }, { delivery: { climate: 8, housing: 3 }, end: 'You fixed the roof' }],
        ['Bank the savings', 'The books look better.', { economics: 2, economy: { headroom: 1.5 } }, { delivery: { climate: -3 }, end: 'You banked the money' }]
      ] }
    }
  },
  {
    id: 'hospital', title: 'The hospital trust', art: 'FOLLOW', mode: 'gov',
    steps: {
      start: { tag: 'NHS crisis', title: 'A whistleblower at {seat} General', body: 'A nurse says patients died waiting on trolleys and managers changed the records.', choices: [
        ['Order a public inquiry', 'The right thing. It will report at the worst possible time.', { trust: 2, polls: -0.4 }, { go: 'report', wait: 26 }],
        ['Order a quick internal review', 'Faster, cheaper, and families do not trust it.', { trust: -1 }, { go: [[0.6, 'cover'], [0.4, 'contained']], wait: 12 }],
        ['Back the trust management', 'Then more staff come forward.', { polls: -1, trust: -2.5 }, { delivery: { health: -4 }, go: 'cover', wait: 6 }]
      ] },
      report: { tag: 'NHS crisis', title: 'The inquiry reports', body: 'It finds years of failure, some under you, and makes 40 recommendations. Families are watching.', choices: [
        ['Accept all of them and fund it', 'Costly. The families thank you.', { trust: 4, polls: 0.6, economy: { headroom: -3 } }, { delivery: { health: 9 }, end: 'You acted on the inquiry' }],
        ['Accept them "in principle"', 'Everyone knows what that means.', { trust: -2, polls: -0.6 }, { delivery: { health: 1 }, end: 'The recommendations are gathering dust' }]
      ] },
      cover: { tag: 'Scandal', title: 'It was covered up', body: 'Emails show your department was warned. {name}, your {role}, says they never saw them.', choices: [
        ['Apologise and open a full inquiry', 'You should have done it the first time.', { polls: -1, trust: -1 }, { go: 'report', wait: 18 }],
        ['Accept {name}\'s resignation', 'The story moves on, mostly.', { polls: -0.8, partyMorale: -2 }, { sack: true, delivery: { health: 2 }, end: 'A resignation closed the hospital scandal' }],
        ['Stand firm', 'You are still answering this at Christmas.', { polls: -2.5, trust: -5 }, { delivery: { health: -5 }, end: 'The cover up stuck to you' }]
      ] },
      contained: { tag: 'NHS crisis', title: 'The review is accepted', body: 'Managers are replaced and waiting times at the trust improve.', choices: [
        ['Roll the changes out nationally', 'Quiet, useful work.', { trust: 1.5, competence: 4, economy: { headroom: -1 } }, { delivery: { health: 5 }, end: 'You fixed the trust' }]
      ] }
    }
  },
  {
    id: 'revolt', title: 'The backbench revolt', art: 'REBELLION', mode: 'gov',
    steps: {
      start: { tag: 'Rebellion', title: 'Sixty of your MPs will vote against', body: 'Your welfare savings have stirred the backbenches. The whips think you might lose.', choices: [
        ['Press on and whip it through', 'A test of strength.', { party: -2 }, { go: [[0.5, 'passed'], [0.5, 'defeat']], wait: 4 }],
        ['Offer concessions', 'The savings shrink and the rebels smell weakness.', { trust: 0.5, economy: { headroom: -1.5 } }, { rebels: 6, go: 'again', wait: 16 }],
        ['Pull the bill', 'A retreat, cleanly done.', { polls: -0.6, partyMorale: 4, economy: { headroom: -2 } }, { delivery: { welfare: 2 }, go: 'again', wait: 20 }],
        ['See the rebels one by one', 'Forty cups of tea.', { party: 2 }, { need: { party: 58 }, go: 'passed', wait: 4 }]
      ] },
      passed: { tag: 'Westminster', title: 'It passes by nine', body: 'You won. The rebels say they will not forget it.', choices: [
        ['Offer the leading rebel a job', 'Poacher turned gamekeeper.', { party: 2, polls: 0.3 }, { rebels: 8, end: 'You won the vote and hired the rebel' }],
        ['Remove the whip from the ringleaders', 'Order restored, resentment stored.', { polls: 0.5, partyMorale: -5, economy: { headroom: 1.5 } }, { rebels: -12, go: 'again', wait: 22 }]
      ] },
      defeat: { tag: 'Westminster', title: 'Defeated on the floor', body: 'The first big Commons defeat of your government.', choices: [
        ['Accept it with good grace', 'Bruising but survivable.', { polls: -1, trust: 0.5, partyMorale: -3 }, { rebels: 3, end: 'You lost the welfare vote' }],
        ['Make it a confidence issue next time', 'They will think twice. They will also remember.', { polls: -0.8, party: 2 }, { rebels: -10, go: 'again', wait: 18 }]
      ] },
      again: { tag: 'Rebellion', title: 'They are organising again', body: 'The same group now has a name, a spokesman and a list of demands.', choices: [
        ['Meet them halfway, in public', 'A government that listens, or one that bends.', { trust: 1, economy: { headroom: -1.5 } }, { rebels: 10, end: 'You made peace with the backbenches' }],
        ['Face them down', 'Nerve pays if your party is with you.', { polls: 0.6, party: 2 }, { need: { party: 55 }, rebels: -6, end: 'You faced down the backbenches' }],
        ['Ignore them', 'They do not ignore you.', { polls: -0.8, partyMorale: -5 }, { rebels: -10, end: 'The revolt became a faction' }]
      ] }
    }
  },
  {
    id: 'minister', title: 'The expenses', art: 'SCANDAL', mode: 'gov',
    steps: {
      start: { tag: 'Scandal', title: '{name} and the second home', body: 'Your {role} has claimed for a flat that a relative appears to live in. {name} says it is a misunderstanding.', choices: [
        ['Ask the standards adviser to look', 'Proper, slow, and the story simmers.', { polls: -0.4, trust: 1 }, { go: [[0.5, 'cleared'], [0.5, 'guilty']], wait: 8 }],
        ['Sack them now', 'Decisive. Possibly unfair.', { trust: 1.5, partyMorale: -3 }, { sack: true, end: 'You sacked first and asked later' }],
        ['Say you have full confidence', 'The five most dangerous words in Westminster.', { polls: -0.6, trust: -1.5 }, { loyalty: 15, go: [[0.3, 'cleared'], [0.7, 'guilty']], wait: 7 }]
      ] },
      cleared: { tag: 'Follow up', title: 'Cleared', body: 'The claim was within the rules. {name} is back on their feet and grateful you waited.', choices: [
        ['Welcome it and move on', 'A small win for patience.', { trust: 1.5, party: 2 }, { loyalty: 12, delivery: { justice: 2 }, end: 'Your minister was cleared' }]
      ] },
      guilty: { tag: 'Scandal', title: 'Not a misunderstanding', body: 'The adviser finds a clear breach. {name} is refusing to resign.', choices: [
        ['Sack them', 'Later than it should have been.', { trust: 0.5, polls: -0.6 }, { sack: true, end: 'You sacked them in the end' }],
        ['Overrule the adviser', 'The adviser resigns instead.', { polls: -2.5, trust: -6, partyMorale: -3 }, { loyalty: 25, end: 'You overruled your own standards adviser' }]
      ] }
    }
  },
  {
    id: 'promise', title: 'The broken promise', art: 'MEDIA', mode: 'gov', earned: true, when: (G) => Object.values(G.policyLifecycle ?? {}).some((p) => p.status === 'stalled' || p.status === 'withdrawn'),
    steps: {
      start: { tag: 'Media', title: 'You promised', body: 'One of your manifesto bills has ground to a halt. A woman from {seat} who voted for you because of it is asking, on air, what happened.', choices: [
        ['Promise it again, with a date', 'She takes you at your word. So does everyone keeping a list.', { trust: 0.5 }, { go: 'date', wait: 24 }],
        ['Explain why you cannot do it yet', 'Candid. Not what she hoped to hear.', { trust: 1, polls: -0.6 }, { end: 'You levelled with voters' }],
        ['Blame officials and the courts', 'You have been in charge for some time.', { polls: -0.8, trust: -2.5 }, { end: 'You blamed everyone else' }]
      ] },
      date: { tag: 'Media', title: 'The date has arrived', body: 'She is back on the programme.', check: 'promise', choices: [
        ['Show her what has been done', 'The bill is moving and she can see it.', { trust: 4, polls: 1 }, { when: 'kept', end: 'You kept the promise' }],
        ['Admit you have missed it', 'It hurts, and it should.', { trust: -1.5, polls: -1 }, { when: 'broken', end: 'You missed your own deadline' }],
        ['Say the timetable was always indicative', 'The clip of you naming the date runs next.', { trust: -5, polls: -1.5 }, { when: 'broken', end: 'You pretended there was no date' }]
      ] }
    }
  },
  {
    id: 'exile', title: 'The return of {exile}', art: 'REBELLION', mode: 'any', earned: true, when: (G) => G.flags?.sacked && G.weeksElapsed - G.flags.sacked.week >= 30,
    steps: {
      start: { tag: 'Rebellion', title: '{exile} has written a book', body: 'You sacked them. They have had time to think, and a publisher. Serialisation starts Sunday.', choices: [
        ['Offer them a way back', 'They take the job. The book loses its ending.', { party: 2, trust: -1, partyMorale: 2 }, { rebels: 6, flagClear: 'sacked', end: 'You brought them back into the fold' }],
        ['Get your version out first', 'A media war you might win.', { media: 1 }, { need: { media: 50 }, go: [[0.65, 'deflated'], [0.35, 'lands']], wait: 3 }],
        ['Say nothing', 'Dignified, if the book is dull.', {}, { go: [[0.4, 'deflated'], [0.6, 'lands']], wait: 3 }]
      ] },
      deflated: { tag: 'Media', title: 'A damp squib', body: 'The revelations are mostly about {exile}.', choices: [
        ['Enjoy it quietly', 'Very quietly.', { polls: 0.5, partyMorale: 4 }, { flagClear: 'sacked', end: 'The book sank' }]
      ] },
      lands: { tag: 'Media', title: 'Chapter nine', body: 'It says you decide things late, alone and by the last person you spoke to. People believe it.', choices: [
        ['Laugh it off', 'Works if you are good at it.', { media: 2, polls: -0.4 }, { need: { charisma: 55 }, flagClear: 'sacked', end: 'You shrugged off the memoir' }],
        ['Change how you run the office', 'Uncomfortable and probably overdue.', { party: 4, competence: 4, polls: -1 }, { flagClear: 'sacked', end: 'The memoir changed how you work' }],
        ['Threaten legal action', 'Sales triple.', { polls: -1.5, trust: -2 }, { flagClear: 'sacked', end: 'You made it a bestseller' }]
      ] }
    }
  },
  {
    id: 'closure_return', title: '{seat} revisited', art: 'FOLLOW', mode: 'gov', earned: true, when: (G) => G.flags?.promised_works,
    steps: {
      start: { tag: 'Jobs', title: 'You are in charge now', body: 'You once stood at a factory gate and promised to fight. The workers would like to know what a government can do.', choices: [
        ['Put money into a new plant there', 'It takes years. The first contracts are signed.', { trust: 4, polls: 1, economy: { headroom: -2.5 } }, { flagClear: 'promised_works', delivery: { economy: 4 }, end: 'You went back and delivered' }],
        ['Offer retraining and warm words', 'They have heard warm words.', { trust: -2, polls: -0.6, economy: { headroom: -0.5 } }, { flagClear: 'promised_works', end: 'You went back with leaflets' }],
        ['Do not go', 'The local paper prints the photograph of you at the gate.', { trust: -4, polls: -1 }, { flagClear: 'promised_works', end: 'You never went back' }]
      ] }
    }
  }
]
