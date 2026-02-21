import { Link } from 'react-router-dom'
import Header from './Header'
import Footer from './Footer'

const LOCATIONS = [
  { path: '/austin',    label: 'Austin, TX' },
  { path: '/hutto',     label: 'Hutto, TX' },
  { path: '/bee-cave',  label: 'Bee Cave, TX' },
]

export default function LocationSelector() {
  return (
    <div className="flex flex-col min-h-dvh">
      <Header />

      <main className="flex-1 flex flex-col" role="main">
        <div className="bg-white rounded-[16px] shadow-[0_4px_32px_rgba(0,0,0,0.10)] p-8 w-[calc(100%-2rem)] max-w-[480px] mx-auto my-6 sm:p-10 sm:my-8 md:my-12 md:flex-none flex flex-col">
          <h1 className="font-display text-[1.65rem] font-normal tracking-[0.01em] uppercase text-[#00283d] text-center leading-tight">
            Select Your Location
          </h1>
          <p className="text-[0.9375rem] text-[#6B7280] text-center mt-1.5">
            Choose the location you visited to leave your review.
          </p>

          <nav className="flex flex-col gap-4 w-full mt-7" aria-label="Location selection">
            {LOCATIONS.map(({ path, label }) => (
              <Link
                key={path}
                to={path}
                className="flex items-center justify-between w-full px-[1.375rem] py-[1.125rem] bg-[#ffcc29] text-[#00283d] border-none rounded-[5px] font-display text-[1.05rem] tracking-[0.04em] uppercase no-underline cursor-pointer shadow-[0_0_10px_0_rgba(0,0,0,0.18)] transition-[background,box-shadow,transform] duration-150 touch-manipulation hover:bg-[#e6b800] hover:shadow-[0_4px_16px_rgba(255,204,41,0.45)] active:scale-[0.985]"
              >
                <span>{label}</span>
                <span className="text-[1.2rem] flex-shrink-0">&#8250;</span>
              </Link>
            ))}
          </nav>
        </div>
      </main>

      <Footer />
    </div>
  )
}
