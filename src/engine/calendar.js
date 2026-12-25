// calendar.js — Phase F1: Parliamentary calendar engine
// Pure functions for sitting/recess detection, MPC meetings, Budget weeks.

// Recess periods (approximate, not pinned to a real published Hansard calendar).
// Defined as {startMonth, startWeek, endMonth, endWeek} using 1-12 for months, 0-3 for weeks.
export const RECESS_PERIODS = [
  { name: 'Christmas', startMonth: 12, startWeek: 3, endMonth: 1, endWeek: 1 },
  { name: 'February half-term', startMonth: 2, startWeek: 2, endMonth: 2, endWeek: 3 },
  { name: 'Easter', startMonth: 4, startWeek: 1, endMonth: 4, endWeek: 2 },
  { name: 'Whitsun/May half-term', startMonth: 5, startWeek: 4, endMonth: 6, endWeek: 1 },
  { name: 'Summer', startMonth: 7, startWeek: 4, endMonth: 9, endWeek: 1 }
]

// isSittingWeek(date) → boolean
// Returns false if {date.month, date.week} falls inside any RECESS_PERIODS range, true otherwise.
// Handles year-end wrapping for Christmas (month 12 → month 1).
export function isSittingWeek(date) {
  const { month, week } = date
  for (const period of RECESS_PERIODS) {
    const inRange =
      period.startMonth < period.endMonth
        ? // Normal range (doesn't wrap year): check if within [startMonth, endMonth]
          month >= period.startMonth && month <= period.endMonth
        : // Wrapping range (e.g. Christmas, Dec 12 → Jan 1): check month 12 OR month 1
          month === period.startMonth || month === period.endMonth

    if (!inRange) continue

    // Fine-grained week check within the qualifying month(s).
    if (period.startMonth === period.endMonth) {
      // Single-month range: week must be in [startWeek, endWeek]
      if (month === period.startMonth && week >= period.startWeek && week <= period.endWeek) {
        return false
      }
    } else {
      // Multi-month range (e.g. Christmas Dec→Jan, Summer Jul→Sept).
      if (month === period.startMonth && week >= period.startWeek) {
        return false // In start month, week >= startWeek
      } else if (month === period.endMonth && week <= period.endWeek) {
        return false // In end month, week <= endWeek
      } else if (month > period.startMonth && month < period.endMonth) {
        return false // In between months
      }
    }
  }
  return true
}

// isMpcWeek(G) → boolean
// MPC meets ~8×/year, roughly every 6-7 weeks. Uses a counter-threshold approach:
// returns true if G.mpcWeek >= 6, indicating the caller should apply the rate decision
// and reset G.mpcWeek = 0 afterward.
export function isMpcWeek(G) {
  return (G.mpcWeek ?? 0) >= 6
}

// isBudgetWeek(G) → boolean
// 2 fiscal events/year, roughly every 26 weeks. Same counter-threshold pattern as isMpcWeek.
export function isBudgetWeek(G) {
  return (G.budgetWeek ?? 0) >= 26
}
