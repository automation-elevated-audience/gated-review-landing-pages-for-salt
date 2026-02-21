export default function Footer({ location }) {
  return (
    <footer className="text-center px-6 pt-4 pb-6 text-[#6B7280] text-[0.8125rem]">
      <p>
        &copy; {new Date().getFullYear()} Salt HVAC
        {location ? ` \u2014 ${location}` : ''}. All rights reserved.
      </p>
    </footer>
  )
}
