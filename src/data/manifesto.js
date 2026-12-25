// Manifesto prose templates, keyed by policy area id.
// Each value is a function (stance) => string producing a full paragraph.
export const MANIFESTO_TEMPLATES = {
  health: (stance) => {
    if (stance.id === 'health_more_funding') {
      return `We will deliver the funding boost our NHS desperately needs, paid for fairly by asking the wealthiest to contribute more. No one should wait years for the care they need, and we refuse to accept managed decline as the new normal.`
    }
    if (stance.id === 'health_reform_efficiency') {
      return `Before asking taxpayers for more, we will reform how the NHS is run, cutting waste and bureaucracy so that every pound spent reaches patients. Only once the system is fit for purpose will we consider further funding increases.`
    }
    return `We will harness the strength of the independent sector to cut waiting lists faster than government alone ever could, introducing real competition and choice while keeping care free at the point of use.`
  },
  economy: (stance) => {
    if (stance.id === 'econ_wealth_tax') {
      return `We will ask the wealthiest in our society to pay their fair share through a new tax on the largest fortunes, using the proceeds to rebuild the public services that working families rely on every day.`
    }
    if (stance.id === 'econ_balanced_budget') {
      return `We will run the public finances responsibly, committing to balance day-to-day spending against revenue so that every promise we make is one we can actually keep.`
    }
    return `We will cut the regulation and red tape holding back growth, freeing businesses to invest, hire and build the prosperity this country has been denied for too long.`
  },
  housing: (stance) => {
    if (stance.id === 'housing_rent_controls') {
      return `We will cap unfair rent increases in the areas where renters are being priced out of their own communities, giving families the stability they need to put down roots.`
    }
    if (stance.id === 'housing_build_targets') {
      return `We will set binding housebuilding targets backed by real funding, ending decades of failure to build the homes this country needs.`
    }
    return `We will free up the planning system so the market can build the homes this country needs, cutting through the bureaucracy that has strangled supply for a generation.`
  },
  education: (stance) => {
    if (stance.id === 'edu_free_school_meals') {
      return `We will provide free school meals to every primary-age child, because no child should learn on an empty stomach and no parent should have to choose between food and bills.`
    }
    if (stance.id === 'edu_curriculum_review') {
      return `We will launch an independent review of the national curriculum to ensure every child leaves school ready for the modern world, not the world of decades past.`
    }
    return `We will expand the academy and free school model, trusting school leaders with the autonomy to drive up standards in their own communities.`
  },
  immigration: (stance) => {
    if (stance.id === 'imm_points_system') {
      return `We will introduce a clearer, skills-based points system that balances control of our borders with the economic needs of our businesses and public services.`
    }
    if (stance.id === 'imm_humanitarian_routes') {
      return `We will expand safe and legal routes for refugees, reducing the dangerous crossings that cost lives and undermine an orderly, humane system.`
    }
    return `We will set firm annual caps on net migration and enforce them rigorously, restoring public confidence that our borders are properly controlled.`
  },
  climate: (stance) => {
    if (stance.id === 'climate_green_investment') {
      return `We will launch a major state-backed investment plan in renewables and grid infrastructure, seizing the economic opportunity of the green transition for British industry and British jobs.`
    }
    if (stance.id === 'climate_market_incentives') {
      return `We will use smart tax incentives and carbon pricing to let the market drive decarbonisation, delivering climate progress without burdening taxpayers with unnecessary state spending.`
    }
    return `We will pursue a pragmatic, balanced energy mix, expanding renewables steadily while ensuring the transition does not leave working families facing unaffordable bills.`
  },
  defence: (stance) => {
    if (stance.id === 'defence_spending_target') {
      return `We will raise our defence spending to meet the threats of a more dangerous world, ensuring our armed forces have the resources they need to keep this country safe.`
    }
    if (stance.id === 'defence_alliance_first') {
      return `We will prioritise modernising our capability within our NATO alliance, ensuring interoperability and readiness without unnecessary new spending commitments.`
    }
    return `We will lead with diplomacy and multilateral engagement first, investing in conflict prevention rather than an unending arms race.`
  },
  welfare: (stance) => {
    if (stance.id === 'welfare_reverse_cuts') {
      return `We will reverse the welfare cuts of recent years and restore uprating in line with earnings, ensuring the social safety net protects the people who need it most.`
    }
    if (stance.id === 'welfare_simplify_system') {
      return `We will simplify the tangle of overlapping benefits into a single, coherent system, making support easier to access without significant new cost to taxpayers.`
    }
    return `We will strengthen work-first conditionality across the benefits system, ensuring support always rewards the effort of those working to get back into employment.`
  },
  transport: (stance) => {
    if (stance.id === 'transport_rail_renationalisation') {
      return `We will bring our railways back into public ownership as contracts expire, ending the fragmented franchise system and delivering a reliable, affordable service for passengers.`
    }
    if (stance.id === 'transport_regional_investment') {
      return `We will target investment at the regional and rural transport links that have been neglected for too long, connecting communities that feel left behind.`
    }
    return `We will launch a major road investment programme, recognising that for millions of households and businesses, the car remains the only practical way to travel.`
  },
  justice: (stance) => {
    if (stance.id === 'justice_sentencing_reform') {
      return `We will shift the justice system's focus toward rehabilitation, cutting reoffending and breaking the cycle of crime rather than simply managing it.`
    }
    if (stance.id === 'justice_court_backlog') {
      return `We will fund additional court sitting days and judges to finally clear the backlog that is denying victims and defendants alike timely justice.`
    }
    return `We will introduce tougher minimum sentences for repeat and violent offenders, because the first duty of any government is to keep its citizens safe.`
  }
}
