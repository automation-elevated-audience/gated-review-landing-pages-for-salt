import { useEffect, useRef } from 'react'

export default function Redirecting({ rating, gbpUrl }) {
  const fillRef = useRef(null)

  useEffect(() => {
    const fill = fillRef.current
    if (fill) {
      // Two rAF frames so the transition fires after element paints
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          fill.style.transition = 'width 3s linear'
          fill.style.width = '100%'
        })
      })
    }

    const timer = setTimeout(() => {
      window.location.href = gbpUrl
    }, 3000)

    return () => clearTimeout(timer)
  }, [gbpUrl])

  const filledStars = '\u2605'.repeat(rating)
  const emptyStars  = '\u2606'.repeat(5 - rating)

  return (
    <section
      className="flex flex-col items-center text-center w-full animate-stateEnter"
      aria-live="assertive"
      aria-label="Redirecting to Google"
    >
      <div className="w-[60px] h-[60px] rounded-full bg-[#22C55E] text-white text-[1.875rem] flex items-center justify-center mx-auto mb-5 animate-popIn">
        &#10003;
      </div>

      <h2 className="font-display text-[1.65rem] font-normal tracking-[0.01em] uppercase text-[#00283d] text-center leading-tight">
        Thank you!
      </h2>
      <p className="text-[0.9375rem] text-[#6B7280] text-center mt-1.5">
        Taking you to Google to share your review&hellip;
      </p>

      <div
        className="flex flex-col items-center gap-1.5 bg-[#FFFBEB] border-[1.5px] border-[#FDE68A] rounded-[10px] px-5 py-[0.875rem] mt-4 mb-1 w-full text-center"
        aria-label="Rating reminder"
      >
        <span className="text-[1.75rem] text-[#ffcc29] tracking-[0.05em] leading-none">
          {filledStars}{emptyStars}
        </span>
        <span className="text-sm text-[#92400E] leading-snug">
          You rated us <strong className="font-bold">{rating} star{rating !== 1 ? 's' : ''}</strong> &mdash; please select the same rating on Google!
        </span>
      </div>

      <div
        className="w-full h-[5px] bg-[#E5E7EB] rounded-full overflow-hidden mt-7"
        role="progressbar"
        aria-label="Redirecting"
      >
        <div ref={fillRef} className="h-full w-0 bg-[#ffcc29] rounded-full" />
      </div>
    </section>
  )
}
