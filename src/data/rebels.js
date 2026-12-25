// Named rebel faction data
export const REBELS = [
  {
    key: 'tom_hardwick',
    name: 'Tom Hardwick',
    initials: 'TH',
    bg: '#A32D2D',
    fg: '#ffffff',
    wing: 'Left',
    role: 'Campaign Group Convenor',
    loyalty: 55,
    memory: [],
    conferences: [
      {
        motion: 'Tom wants conference to pass a binding motion committing the party to public ownership of energy and rail, with no caveats about cost. He says anything less is a betrayal of members.',
        choices: [
          {
            text: 'Back the motion in full',
            partyBoost: -4,
            loyaltyChange: 18,
            rebelLoyalty: 18,
            trustHit: -2,
            pollBloc: 'public_sector',
            blocBoost: 3,
            outcome: 'Tom told the hall it was "the first honest conference in a decade." The left wing is delighted, but commentators called it a lurch.'
          },
          {
            text: 'Offer a watered-down compromise wording',
            partyBoost: 2,
            loyaltyChange: 2,
            rebelLoyalty: 2,
            trustHit: 0,
            pollBloc: 'public_sector',
            blocBoost: 1,
            outcome: 'Tom grudgingly accepted the compromise, telling allies "it is a start, not an ending."'
          },
          {
            text: 'Reject the motion outright',
            partyBoost: 6,
            loyaltyChange: -20,
            rebelLoyalty: -20,
            trustHit: -3,
            pollBloc: 'business',
            blocBoost: 2,
            outcome: 'Tom walked out of the session visibly furious, telling reporters the leadership had "shown its true colours."'
          }
        ]
      },
      {
        motion: 'Tom is demanding the leadership commit to reversing welfare cuts in full and accuses you of triangulating with the right-wing press.',
        choices: [
          {
            text: 'Commit to a full reversal',
            partyBoost: -3,
            loyaltyChange: 15,
            rebelLoyalty: 15,
            trustHit: -1,
            pollBloc: 'public_sector',
            blocBoost: 2,
            outcome: 'Tom called it "a conference to be proud of" and praised the leadership from the platform for the first time in years.'
          },
          {
            text: 'Promise a partial review',
            partyBoost: 1,
            loyaltyChange: 0,
            rebelLoyalty: 0,
            trustHit: 0,
            pollBloc: 'public_sector',
            blocBoost: 1,
            outcome: 'Tom said the review was "movement, but not enough movement" and reserved judgement.'
          },
          {
            text: 'Defend the current welfare position',
            partyBoost: 5,
            loyaltyChange: -16,
            rebelLoyalty: -16,
            trustHit: -2,
            pollBloc: 'business',
            blocBoost: 2,
            outcome: 'Tom accused the leadership of "managing decline instead of fighting it" in a fiery point of order.'
          }
        ]
      },
      {
        motion: 'Tom is pushing a motion to mandate annual party conferences vote on the leader\'s platform, effectively a standing confidence mechanism aimed squarely at you.',
        choices: [
          {
            text: 'Accept the accountability motion',
            partyBoost: -5,
            loyaltyChange: 20,
            rebelLoyalty: 20,
            trustHit: 1,
            pollBloc: 'public_sector',
            blocBoost: 2,
            outcome: 'Tom called the result "a victory for party democracy" and significantly softened his rhetoric afterward.'
          },
          {
            text: 'Negotiate a watered-down annual review instead',
            partyBoost: 0,
            loyaltyChange: 4,
            rebelLoyalty: 4,
            trustHit: 0,
            pollBloc: 'public_sector',
            blocBoost: 1,
            outcome: 'Tom accepted the review mechanism as "better than nothing" but made clear he\'ll push further next year.'
          },
          {
            text: 'Whip hard against the motion and win the floor vote',
            partyBoost: 7,
            loyaltyChange: -22,
            rebelLoyalty: -22,
            trustHit: -2,
            pollBloc: 'business',
            blocBoost: 2,
            outcome: 'Tom lost the vote badly and told journalists in the bar afterward that "the membership has been stitched up again."'
          }
        ]
      }
    ]
  },
  {
    key: 'diana_fenwick',
    name: 'Diana Fenwick',
    initials: 'DF',
    bg: '#185FA5',
    fg: '#ffffff',
    wing: 'Right',
    role: 'Business Liaison Chair',
    loyalty: 60,
    memory: [],
    conferences: [
      {
        motion: 'Diana wants a clear conference commitment to cut corporation tax and reassure business donors who have been wavering since the last manifesto draft leaked.',
        choices: [
          {
            text: 'Commit publicly to the tax cut',
            partyBoost: 4,
            loyaltyChange: 16,
            rebelLoyalty: 16,
            trustHit: -1,
            pollBloc: 'business',
            blocBoost: 3,
            outcome: 'Diana hosted a packed fringe event afterward and told donors "the party is finally serious about growth again."'
          },
          {
            text: 'Offer a smaller, targeted business rates review',
            partyBoost: 1,
            loyaltyChange: 3,
            rebelLoyalty: 3,
            trustHit: 0,
            pollBloc: 'business',
            blocBoost: 1,
            outcome: 'Diana called the review "a reasonable first step" but pressed for more detail before the next conference.'
          },
          {
            text: 'Reject the request and emphasise public investment instead',
            partyBoost: -3,
            loyaltyChange: -17,
            rebelLoyalty: -17,
            trustHit: -1,
            pollBloc: 'renters',
            blocBoost: 2,
            outcome: 'Diana was seen leaving the hall early; donors briefed journalists about "serious concerns" over the party\'s direction.'
          }
        ]
      },
      {
        motion: 'Diana is furious about a backbench amendment threatening a windfall tax on a sector that funds several major donors, and wants you to whip it down.',
        choices: [
          {
            text: 'Whip against the windfall tax amendment',
            partyBoost: 4,
            loyaltyChange: 14,
            rebelLoyalty: 14,
            trustHit: -2,
            pollBloc: 'business',
            blocBoost: 2,
            outcome: 'Diana thanked the leadership privately and confirmed continued donor support for the coming year.'
          },
          {
            text: 'Allow a free vote',
            partyBoost: 0,
            loyaltyChange: -2,
            rebelLoyalty: -2,
            trustHit: 0,
            pollBloc: 'business',
            blocBoost: 0,
            outcome: 'Diana said a free vote was "not the reassurance donors were hoping for" but accepted it was not outright hostility.'
          },
          {
            text: 'Back the windfall tax',
            partyBoost: -2,
            loyaltyChange: -19,
            rebelLoyalty: -19,
            trustHit: -1,
            pollBloc: 'under30',
            blocBoost: 3,
            outcome: 'Diana warned allies that "the business community will remember this conference for a long time."'
          }
        ]
      },
      {
        motion: 'Diana wants the leadership to publicly distance itself from Tom Hardwick\'s wing of the party ahead of donor season, framing it as a "decisive moment" for the party\'s direction.',
        choices: [
          {
            text: 'Make a clear public break with the hard left',
            partyBoost: 5,
            loyaltyChange: 18,
            rebelLoyalty: 18,
            trustHit: -2,
            pollBloc: 'business',
            blocBoost: 2,
            outcome: 'Diana called it "the speech the business community has been waiting years for."'
          },
          {
            text: 'Stay studiously neutral on internal factions',
            partyBoost: 0,
            loyaltyChange: 0,
            rebelLoyalty: 0,
            trustHit: 0,
            pollBloc: 'business',
            blocBoost: 0,
            outcome: 'Diana said neutrality "isn\'t leadership" but didn\'t escalate further.'
          },
          {
            text: 'Defend party unity and refuse to single out any wing',
            partyBoost: -2,
            loyaltyChange: -15,
            rebelLoyalty: -15,
            trustHit: 0,
            pollBloc: 'public_sector',
            blocBoost: 1,
            outcome: 'Diana told donors privately that the leadership "lacks the courage to make hard choices."'
          }
        ]
      }
    ]
  },
  {
    key: 'blessing_okonkwo',
    name: 'Blessing Okonkwo',
    initials: 'BO',
    bg: '#3B6D11',
    fg: '#ffffff',
    wing: 'Progressive',
    role: 'Progressive Caucus Chair',
    loyalty: 58,
    memory: [],
    conferences: [
      {
        motion: 'Blessing wants a firm conference pledge on climate adaptation funding and accuses the leadership of treating the progressive caucus as an afterthought.',
        choices: [
          {
            text: 'Make the firm climate pledge',
            partyBoost: -2,
            loyaltyChange: 17,
            rebelLoyalty: 17,
            trustHit: 0,
            pollBloc: 'under30',
            blocBoost: 3,
            outcome: 'Blessing told a cheering hall that "finally, this party sounds like it believes its own warnings."'
          },
          {
            text: 'Offer a phased, costed climate commitment',
            partyBoost: 1,
            loyaltyChange: 4,
            rebelLoyalty: 4,
            trustHit: 0,
            pollBloc: 'under30',
            blocBoost: 1,
            outcome: 'Blessing said the phased approach was "honest, if not inspiring" and signalled cautious support.'
          },
          {
            text: 'Decline to commit further funding this cycle',
            partyBoost: 3,
            loyaltyChange: -18,
            rebelLoyalty: -18,
            trustHit: -1,
            pollBloc: 'rural',
            blocBoost: 2,
            outcome: 'Blessing told reporters the caucus felt "taken for granted, again" and hinted at a formal complaint to the NEC.'
          }
        ]
      },
      {
        motion: 'Blessing is leading a push for an all-women, all-minority shortlist policy for the next selection round and wants the leadership\'s explicit backing on the conference floor.',
        choices: [
          {
            text: 'Back the shortlist policy on the floor',
            partyBoost: -3,
            loyaltyChange: 16,
            rebelLoyalty: 16,
            trustHit: 0,
            pollBloc: 'under30',
            blocBoost: 2,
            outcome: 'Blessing called it "the moment the caucus stopped feeling like guests at their own party conference."'
          },
          {
            text: 'Support the principle but leave detail to the NEC',
            partyBoost: 0,
            loyaltyChange: 2,
            rebelLoyalty: 2,
            trustHit: 0,
            pollBloc: 'under30',
            blocBoost: 1,
            outcome: 'Blessing accepted the deferral "for now" but warned patience was not unlimited.'
          },
          {
            text: 'Oppose the policy as legally risky',
            partyBoost: 2,
            loyaltyChange: -20,
            rebelLoyalty: -20,
            trustHit: -2,
            pollBloc: 'rural',
            blocBoost: 1,
            outcome: 'Blessing walked out of the NEC briefing and told supporters the leadership had "chosen comfort over justice."'
          }
        ]
      },
      {
        motion: 'Blessing wants the conference to adopt a formal commitment to net zero a full five years earlier than the current platform, framed as a generational test of the party\'s seriousness.',
        choices: [
          {
            text: 'Adopt the accelerated net zero target',
            partyBoost: -4,
            loyaltyChange: 19,
            rebelLoyalty: 19,
            trustHit: 0,
            pollBloc: 'under30',
            blocBoost: 3,
            outcome: 'Blessing told the hall "today this party finally caught up with the science" to sustained applause.'
          },
          {
            text: 'Commit to review the target within two years',
            partyBoost: 0,
            loyaltyChange: 3,
            rebelLoyalty: 3,
            trustHit: 0,
            pollBloc: 'under30',
            blocBoost: 1,
            outcome: 'Blessing called the review "a delay dressed up as progress" but did not escalate.'
          },
          {
            text: 'Keep the existing target, citing cost concerns',
            partyBoost: 3,
            loyaltyChange: -19,
            rebelLoyalty: -19,
            trustHit: -1,
            pollBloc: 'business',
            blocBoost: 1,
            outcome: 'Blessing accused the leadership of "hiding behind spreadsheets while the planet burns" in a widely clipped speech.'
          }
        ]
      }
    ]
  }
]
