import { useEffect, useRef, useState } from 'react'
import { useGameStore } from '../../store/gameStore'
import { MONTHS } from '../../utils/format'

export default function GameMenu({ onClose }) {
  const listSlots = useGameStore((s) => s.listSlots)
  const saveToSlot = useGameStore((s) => s.saveToSlot)
  const quitToMenu = useGameStore((s) => s.quitToMenu)
  const [slots, setSlots] = useState(() => listSlots())
  const [message, setMessage] = useState('')
  const [confirm, setConfirm] = useState(null)
  const ref = useRef(null)

  useEffect(() => { ref.current?.showModal() }, [])

  const save = (n, taken) => {
    if (taken && confirm !== n) {
      setConfirm(n)
      return
    }
    setConfirm(null)
    setMessage(saveToSlot(n) ? `Saved in slot ${n}.` : 'This browser refused to store the save. Free some space or allow site data, then try again.')
    setSlots(listSlots())
  }

  return (
    <dialog className="sheet" ref={ref} onClose={onClose} onClick={(e) => e.target === ref.current && ref.current.close()}>
      <div className="sheet-body">
        <div className="sheet-head">
          <h2>Save this game</h2>
          <button className="text-btn" onClick={() => ref.current.close()}>Close</button>
        </div>
        <ul className="slots">
          {[1, 2, 3, 4, 5].map((n) => {
            const slot = slots.find((x) => x.slot === n)
            return (
              <li key={n}>
                <button onClick={() => save(n, !!slot)}>
                  <span className="slot-n">{n}</span>
                  <span>{slot ? <><b>{slot.party}</b><small>{MONTHS[slot.date?.month]} {slot.date?.year}</small></> : <small>Empty</small>}</span>
                  <em>{confirm === n ? 'Tap again to replace' : slot ? 'Replace' : 'Save here'}</em>
                </button>
              </li>
            )
          })}
        </ul>
        <p className="hint" role="status">{message || 'Your game is also kept automatically as you play.'}</p>
        <button className="btn quiet wide" onClick={quitToMenu}>Leave for the start screen</button>
      </div>
    </dialog>
  )
}
