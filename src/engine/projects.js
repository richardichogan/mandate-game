// advanceProjects(G, activeProjects, randomFn) -> { projects, headroomDelta, events: [] }
// Pure function. For each 'underway' project instance, deducts a proportional weekly
// share of totalCost from G.economy.headroom (deliberate — national-scale spending is
// fiscal headroom, not campaign cash; see data/projects.js header comment), rolls
// overrun/scandal risk once per year (yearOnly=true on the weekly call cadence, same
// yearly cadence as engine/trends.js), and on reaching durationYears applies
// payoffEffects and sets status: 'complete'.
// `events` returns { kind: 'overrun'|'scandal'|'complete', project, templateId } entries
// for the caller (gameStore) to log to Hansard / press.

export function advanceProjects(G, activeProjects, randomFn = Math.random, { yearTick = false, templates = [] } = {}) {
  const projects = []
  const events = []
  let headroomDelta = 0

  for (const proj of activeProjects ?? []) {
    if (proj.status !== 'underway') {
      projects.push(proj)
      continue
    }
    const template = templates.find((t) => t.id === proj.templateId)
    if (!template) {
      projects.push(proj)
      continue
    }

    const weeklyShare = template.totalCost / (template.durationYears * 52)
    headroomDelta -= weeklyShare
    let next = {
      ...proj,
      weeksElapsed: proj.weeksElapsed + 1,
      totalSpent: proj.totalSpent + weeklyShare
    }

    if (yearTick) {
      if (randomFn() < (template.overrunRiskPerYear ?? 0)) {
        events.push({ kind: 'overrun', project: next, templateId: template.id })
      }
      if (randomFn() < (template.scandalRiskPerYear ?? 0)) {
        events.push({ kind: 'scandal', project: next, templateId: template.id })
      }
    }

    if (next.weeksElapsed >= template.durationYears * 52) {
      next = { ...next, status: 'complete' }
      events.push({ kind: 'complete', project: next, templateId: template.id })
    }

    projects.push(next)
  }

  return { projects, headroomDelta, events }
}
