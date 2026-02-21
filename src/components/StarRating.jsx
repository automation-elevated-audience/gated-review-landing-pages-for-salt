import { useState } from 'react'

export default function StarRating({ onSelect }) {
  const [hovered, setHovered]       = useState(-1)
  const [locked, setLocked]         = useState(false)
  const [lockedRating, setLockedRating] = useState(0)
  const [poppingIdx, setPoppingIdx] = useState(-1)

  const isFilled = (idx) =>
    locked ? idx < lockedRating : idx <= hovered

  function handleClick(idx) {
    if (locked) return
    const rating = idx + 1
    setLocked(true)
    setLockedRating(rating)
    setPoppingIdx(idx)
    setTimeout(() => onSelect(rating), 420)
  }

  return (
    <section
      className="flex flex-col items-center text-center w-full animate-stateEnter"
      aria-label="Rate your experience"
      aria-live="polite"
    >
      <h1 className="font-display text-[1.65rem] sm:text-[1.625rem] font-normal tracking-[0.01em] uppercase text-[#00283d] text-center leading-tight">
        Your feedback is important to us!
      </h1>
      <p className="text-[0.9375rem] text-[#6B7280] text-center mt-1.5">
        How would you rate your experience with us?
      </p>

      <div
        className="flex gap-1.5 justify-center mt-7 mb-3 p-1"
        role="radiogroup"
        aria-label="Star rating"
        onMouseLeave={() => { if (!locked) setHovered(-1) }}
      >
        {[0, 1, 2, 3, 4].map((idx) => (
          <button
            key={idx}
            type="button"
            aria-label={`${idx + 1} star${idx + 1 !== 1 ? 's' : ''}`}
            className={[
              'bg-transparent border-none cursor-pointer leading-none',
              'text-[clamp(2.75rem,13vw,3.5rem)] sm:text-[3.5rem]',
              'p-[0.05em_0.025em] select-none touch-manipulation',
              'min-w-[44px] min-h-[44px] flex items-center justify-center',
              'transition-colors duration-150',
              'focus-visible:outline-2 focus-visible:outline-[#00283d] focus-visible:outline-offset-[3px] focus-visible:rounded',
              isFilled(idx) ? 'text-[#ffcc29]' : 'text-[#D1D5DB]',
              poppingIdx === idx ? 'animate-starPop' : '',
            ].join(' ')}
            onMouseEnter={() => { if (!locked) setHovered(idx) }}
            onTouchStart={() => { if (!locked) setHovered(idx) }}
            onClick={() => handleClick(idx)}
            onAnimationEnd={() => { if (poppingIdx === idx) setPoppingIdx(-1) }}
          >
            &#9733;
          </button>
        ))}
      </div>

      <p className="text-[0.8125rem] text-[#6B7280] mb-2">Tap a star to get started</p>
    </section>
  )
}
