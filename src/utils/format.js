export const MONTHS = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

export const BLOC_LABELS = {
  renters: 'Renters',
  homeowners: 'Homeowners',
  public_sector: 'Public sector',
  business: 'Business',
  under30: 'Under 30s',
  rural: 'Rural',
  pensioners: 'Pensioners'
}

export const CHANGE_LABELS = {
  polls: 'Polls',
  trust: 'Trust',
  partyMorale: 'Party morale',
  funds: 'Funds',
  charisma: 'Charisma',
  economics: 'Economics',
  media: 'Media skill',
  party: 'Party management',
  vision: 'Vision'
}

export function initialsOf(name) {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return ''
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

export function money(value) {
  const v = Math.abs(value ?? 0)
  const sign = value < 0 ? '-' : ''
  if (v >= 1e6) return `${sign}£${(v / 1e6).toFixed(v >= 1e7 ? 1 : 2)}m`
  if (v >= 1e3) return `${sign}£${Math.round(v / 1e3)}k`
  return `${sign}£${Math.round(v)}`
}

// Event tags are stored in capitals; the interface uses sentence case.
const KEEP = { NHS: 'NHS', AI: 'AI', PMQS: 'PMQs', TV: 'TV', LAURA: 'Laura', KUENSSBERG: 'Kuenssberg', "KING'S": "King's" }
export function tagLabel(tag) {
  return (tag ?? '')
    .split(' ')
    .map((word, i) => KEEP[word.toUpperCase()] ?? (i === 0 ? word.charAt(0).toUpperCase() + word.slice(1).toLowerCase() : word.toLowerCase()))
    .join(' ')
}

// Black or white text, whichever reads better on a party colour.
export function inkOn(hex) {
  const n = parseInt((hex ?? '#000000').slice(1), 16)
  const lin = [n >> 16, (n >> 8) & 255, n & 255].map((c) => {
    const v = c / 255
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2] > 0.32 ? '#10241e' : '#ffffff'
}

const weeksUntil = (date, month) => ((month - date.month + 12) % 12) * 4 - date.week

// The fixed points ahead, so a quiet week still has something to plan for.
export function comingUp(G) {
  const items = []
  const pmqs = Math.max(1, (G.inPower ? 8 : 10) - (G.weeksElapsed - G.pmqWeek))
  items.push({ label: "Prime Minister's Questions", weeks: pmqs, about: true })
  const inSeason = G.date.month === 10 || G.date.month === 11
  let conference = inSeason ? 48 : weeksUntil(G.date, 10)
  if (conference <= 0) conference += 48
  items.push({ label: 'Party conference', weeks: conference })
  let locals = G.date.month === 5 ? 44 - G.date.week : weeksUntil(G.date, 4)
  if (locals <= 0) locals += 48
  items.push({ label: 'Local elections', weeks: locals })
  items.push({ label: 'General election, at the latest', weeks: Math.max(1, 240 - (G.weeksElapsed - (G.parliamentFirstSatWeek ?? 0))) })
  return items.sort((a, b) => a.weeks - b.weeks)
}

export function weeksText(n) {
  if (n >= 48) {
    const years = Math.floor(n / 48)
    const months = Math.round((n % 48) / 4)
    return `${years} yr${years > 1 ? 's' : ''}${months ? ` ${months} mo` : ''}`
  }
  return `${n} wk${n === 1 ? '' : 's'}`
}
