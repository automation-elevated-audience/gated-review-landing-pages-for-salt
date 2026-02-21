import { useState, useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import { LOCATIONS } from '../locations'
import Header from './Header'
import Footer from './Footer'
import StarRating from './StarRating'
import HighForm from './HighForm'
import LowForm from './LowForm'
import Redirecting from './Redirecting'
import ThankYou from './ThankYou'

export default function ReviewPage({ locationKey }) {
  const config = LOCATIONS[locationKey]

  const [step, setStep]     = useState('stars')
  const [rating, setRating] = useState(0)

  useEffect(() => {
    if (config) {
      document.title = `Rate Your Experience | Salt HVAC \u2013 ${config.location}`
    }
  }, [config])

  if (!config) return <Navigate to="/" replace />

  function handleStarSelect(r) {
    setRating(r)
    setStep(r >= 4 ? 'highForm' : 'lowForm')
  }

  return (
    <div className="flex flex-col min-h-dvh">
      <Header />

      <main className="flex-1 flex flex-col md:justify-between" role="main">
        <div className="bg-white rounded-[16px] shadow-[0_4px_32px_rgba(0,0,0,0.10)] p-8 w-[calc(100%-2rem)] max-w-[480px] mx-auto my-6 sm:p-10 sm:my-8 md:my-12 md:flex-none flex flex-col relative overflow-hidden">
          {step === 'stars' && (
            <StarRating onSelect={handleStarSelect} />
          )}
          {step === 'highForm' && (
            <HighForm
              rating={rating}
              config={config}
              onSuccess={() => setStep('redirecting')}
            />
          )}
          {step === 'lowForm' && (
            <LowForm
              rating={rating}
              config={config}
              onSuccess={() => setStep('thankYou')}
            />
          )}
          {step === 'redirecting' && (
            <Redirecting rating={rating} gbpUrl={config.gbpUrl} />
          )}
          {step === 'thankYou' && (
            <ThankYou />
          )}
        </div>
      </main>

      <Footer location={config.location} />
    </div>
  )
}
