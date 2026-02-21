import { useState } from 'react'

const inputBase =
  'w-full px-4 py-3 border-[1.5px] rounded-[6px] text-base text-[#414141] bg-white ' +
  'transition-[border-color,box-shadow] duration-150 appearance-none [-webkit-appearance:none] ' +
  'focus:outline-none focus:border-[#00283d] focus:shadow-[0_0_0_3px_rgba(0,40,61,0.12)] ' +
  'placeholder:text-[#D1D5DB]'

const inputValid   = 'border-[#E5E7EB]'
const inputInvalid = 'border-[#EF4444] shadow-[0_0_0_3px_rgba(239,68,68,0.12)]'

export default function LowForm({ rating, config, onSuccess }) {
  const [comments, setComments]   = useState('')
  const [name, setName]           = useState('')
  const [phone, setPhone]         = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError]         = useState('')
  const [submitting, setSubmitting] = useState(false)

  const badge = `${rating}/5  ${'\u2605'.repeat(rating)}${'\u2606'.repeat(5 - rating)}`

  async function handleSubmit(e) {
    e.preventDefault()
    const errs = {
      comments: !comments.trim(),
      name:     !name.trim(),
      phone:    !phone.trim(),
    }
    setFieldErrors(errs)
    if (errs.comments || errs.name || errs.phone) {
      setError('Please fill in all required fields.')
      return
    }
    setError('')
    setSubmitting(true)
    try {
      const res = await fetch('/api/submit', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'feedback', rating,
          location: config.location,
          name: name.trim(), phone: phone.trim(),
          email: '', comments: comments.trim(),
        }),
      })
      if (!res.ok) throw new Error()
      onSuccess()
    } catch {
      setError('Something went wrong. Please try again or call us directly.')
    } finally {
      setSubmitting(false)
    }
  }

  function clearField(field, setter) {
    return (e) => {
      setter(e.target.value)
      setFieldErrors((f) => ({ ...f, [field]: false }))
      if (error) setError('')
    }
  }

  return (
    <section
      className="flex flex-col items-center text-center w-full animate-stateEnter"
      aria-live="polite"
      aria-label="Share your feedback"
    >
      <div className="inline-flex items-center gap-1.5 bg-[#ffcc29] text-[#5a2d00] font-bold text-sm px-[0.875rem] py-[0.3rem] rounded-full mb-[1.125rem] tracking-[0.01em]">
        {badge}
      </div>

      <h2 className="font-display text-[1.65rem] font-normal tracking-[0.01em] uppercase text-[#00283d] text-center leading-tight">
        We&rsquo;re sorry to hear that.
      </h2>
      <p className="text-[0.9375rem] text-[#6B7280] text-center mt-1.5">
        Please tell us what happened so we can make it right.
      </p>

      <form onSubmit={handleSubmit} noValidate className="w-full text-left mt-5">
        <div className="flex flex-col gap-[0.3125rem] mb-4">
          <label htmlFor="low-comments" className="text-sm font-semibold text-[#414141]">
            Please tell us more about your experience <span aria-hidden="true">*</span>
          </label>
          <textarea
            id="low-comments"
            name="comments"
            placeholder="Tell us more about your experience…"
            rows={4}
            value={comments}
            onChange={clearField('comments', setComments)}
            className={`${inputBase} resize-y min-h-[100px] leading-[1.55] max-w-full md:resize-y ${fieldErrors.comments ? inputInvalid : inputValid}`}
          />
        </div>

        <div className="flex flex-col gap-[0.3125rem] mb-4">
          <label htmlFor="low-name" className="text-sm font-semibold text-[#414141]">
            Name <span aria-hidden="true">*</span>
          </label>
          <input
            type="text"
            id="low-name"
            name="name"
            placeholder="Name"
            autoComplete="name"
            inputMode="text"
            value={name}
            onChange={clearField('name', setName)}
            className={`${inputBase} ${fieldErrors.name ? inputInvalid : inputValid}`}
          />
        </div>

        <div className="flex flex-col gap-[0.3125rem] mb-4">
          <label htmlFor="low-phone" className="text-sm font-semibold text-[#414141]">
            Phone <span aria-hidden="true">*</span>
          </label>
          <input
            type="tel"
            id="low-phone"
            name="phone"
            placeholder="Phone"
            autoComplete="tel"
            inputMode="tel"
            value={phone}
            onChange={clearField('phone', setPhone)}
            className={`${inputBase} ${fieldErrors.phone ? inputInvalid : inputValid}`}
          />
        </div>

        {error && (
          <div
            role="alert"
            className="bg-[#FEF2F2] border border-[#FECACA] rounded-[6px] text-[#EF4444] text-sm font-medium px-[0.875rem] py-[0.625rem] mb-[0.875rem] text-left"
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className={[
            'flex items-center justify-center gap-2 w-full py-[0.9375rem] px-6',
            'border-none rounded-[5px] font-display text-[0.95rem] uppercase tracking-[0.04em]',
            'touch-manipulation transition-[background,transform,box-shadow,opacity] duration-150',
            submitting
              ? 'bg-[#E5E7EB] text-[#6B7280] cursor-not-allowed shadow-none'
              : 'bg-[#ffcc29] text-[#00283d] font-bold cursor-pointer shadow-[0_0_10px_0_rgba(0,0,0,0.18)] hover:bg-[#e6b800] hover:shadow-[0_4px_16px_rgba(255,204,41,0.45)] active:scale-[0.985]',
          ].join(' ')}
        >
          {submitting ? (
            <span
              className="w-[1.125em] h-[1.125em] border-[2.5px] border-[rgba(0,40,61,0.25)] border-t-[#00283d] rounded-full animate-spin flex-shrink-0"
              aria-hidden="true"
            />
          ) : (
            <span>Submit Feedback</span>
          )}
        </button>
      </form>
    </section>
  )
}
