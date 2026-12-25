// Abstract artwork for decision cards. Each family of event has its own composition, so you
// recognise the kind of trouble before you read a word.
const FAMILIES = [
  ['chamber', /PMQ|WESTMINSTER|KING|BUDGET|REGULATOR|GENERAL ELECTION|STRATEGIC$/],
  ['people', /REBELLION|SHADOW|ADVISOR|LEADERSHIP|FINANCES|SCANDAL|FOLLOW/],
  ['ballot', /ELECTION/],
  ['signal', /MEDIA|TV|QUESTION TIME|NEWSNIGHT|LAURA/],
  ['grid', /CYBER|RANSOM|DATA|TECH/],
  ['globe', /FOREIGN|TRADE|GEOPOL/],
  ['steps', /./]
]

const ART = {
  chamber: (
    <>
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={20 + i * 26} y={14 + i * 7} width="16" height={92 - i * 14} fill="#fff" opacity={0.16 + i * 0.13} />)}
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={364 - i * 26} y={14 + i * 7} width="16" height={92 - i * 14} fill={i === 4 ? 'var(--party)' : '#fff'} opacity={i === 4 ? 1 : 0.16 + i * 0.13} />)}
      <rect x="192" y="44" width="16" height="32" fill="#fff" />
    </>
  ),
  people: (
    <>
      <circle cx="120" cy="72" r="58" fill="#fff" opacity=".16" /><circle cx="180" cy="50" r="44" fill="#fff" opacity=".22" />
      <circle cx="244" cy="76" r="52" fill="#fff" opacity=".3" /><circle cx="306" cy="46" r="30" fill="var(--party)" />
    </>
  ),
  ballot: (
    <>
      {[0, 1, 2].map((i) => <rect key={i} x="60" y={16 + i * 32} width={[190, 130, 230][i]} height="20" fill="#fff" opacity={0.18 + i * 0.1} />)}
      <path d="M318 34 366 82M366 34 318 82" stroke="var(--party)" strokeWidth="13" />
    </>
  ),
  signal: (
    <>
      {[22, 46, 70, 94, 118, 142].map((r, i) => <circle key={r} cx="290" cy="120" r={r} fill="none" stroke="#fff" strokeWidth="9" opacity={0.5 - i * 0.07} />)}
      <circle cx="290" cy="120" r="12" fill="var(--party)" />
    </>
  ),
  grid: (
    <>
      {Array.from({ length: 40 }, (_, i) => {
        const col = i % 10
        const hit = i === 17
        return <rect key={i} x={50 + col * 30 + (hit ? 9 : 0)} y={8 + Math.floor(i / 10) * 28 - (hit ? 7 : 0)} width="20" height="20" fill={hit ? 'var(--party)' : '#fff'} opacity={hit ? 1 : 0.12 + ((i * 7) % 5) * 0.06} />
      })}
    </>
  ),
  globe: (
    <>
      <path d="M40 120a110 110 0 0 1 220 0z" fill="#fff" opacity=".16" /><path d="M150 0a90 90 0 0 0 180 0z" fill="#fff" opacity=".26" />
      <path d="M250 120a56 56 0 0 1 112 0z" fill="var(--party)" />
    </>
  ),
  steps: (
    <>
      {[30, 52, 44, 74, 62, 96].map((h, i) => <rect key={i} x={56 + i * 50} y={120 - h} width="38" height={h} fill={i === 5 ? 'var(--party)' : '#fff'} opacity={i === 5 ? 1 : 0.16 + i * 0.06} />)}
    </>
  )
}

export default function Emblem({ tag }) {
  const family = FAMILIES.find(([, re]) => re.test((tag ?? '').toUpperCase()))[0]
  return (
    <svg className="emblem" viewBox="0 0 400 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {ART[family]}
    </svg>
  )
}
