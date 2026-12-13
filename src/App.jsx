import { useState } from 'react'
import IntroScreen from './pages/entrance/IntroScreen'
import PromptScreen from './pages/entrance/PromptScreen'

export default function App() {
  const [stage, setStage] = useState('intro')

  if (stage === 'intro') {
    return <IntroScreen onEnter={() => setStage('prompt')} />
  }

  if (stage === 'prompt') {
    return (
      <PromptScreen
        onBurn={() => setStage('home')}
        onJustEnter={() => setStage('home')}
      />
    )
  }

  return (
    <main>
      <p>Home coming soon.</p>
    </main>
  )
}