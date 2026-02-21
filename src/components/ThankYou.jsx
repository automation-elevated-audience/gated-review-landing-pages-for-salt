export default function ThankYou() {
  return (
    <section
      className="flex flex-col items-center text-center w-full animate-stateEnter"
      aria-live="assertive"
      aria-label="Thank you for your feedback"
    >
      <div className="w-[60px] h-[60px] rounded-full bg-[#22C55E] text-white text-[1.875rem] flex items-center justify-center mx-auto mb-5 animate-popIn">
        &#10003;
      </div>

      <h2 className="font-display text-[1.65rem] font-normal tracking-[0.01em] uppercase text-[#00283d] text-center leading-tight">
        Thank you for your feedback.
      </h2>
      <p className="text-[0.9375rem] text-[#6B7280] text-center mt-1.5">
        A member of our team will follow up with you shortly.
        We appreciate you giving us the opportunity to make this right.
      </p>
    </section>
  )
}
