import { useState } from 'react'
import IntroScreen from './pages/entrance/IntroScreen'

export default function App() {
  const [entered, setEntered] = useState(false)

  if (!entered) {
    return <IntroScreen onEnter={() => setEntered(true)} />
  }

  return (
    <main>
      <p>Home coming soon</p>
    </main>
  )
}