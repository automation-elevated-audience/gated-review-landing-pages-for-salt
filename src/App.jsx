import { Routes, Route, Navigate } from 'react-router-dom'
import LocationSelector from './components/LocationSelector'
import ReviewPage from './components/ReviewPage'

export default function App() {
  return (
    <Routes>
      <Route path="/"          element={<LocationSelector />} />
      <Route path="/austin"    element={<ReviewPage locationKey="austin" />} />
      <Route path="/hutto"     element={<ReviewPage locationKey="hutto" />} />
      <Route path="/bee-cave"  element={<ReviewPage locationKey="bee-cave" />} />
      <Route path="*"          element={<Navigate to="/" replace />} />
    </Routes>
  )
}
