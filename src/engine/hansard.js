// pushHansard(hansard, entry) -> new array
// Tiny pure helper for appending to the append-only Hansard log.
export function pushHansard(hansard, { week, year, chamber, type, summary }) {
  return [...(hansard ?? []), { week, year, chamber, type, summary }]
}
