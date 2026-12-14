import { useState } from 'react'
import IntroScreen from './pages/entrance/IntroScreen'
import PromptScreen from './pages/entrance/PromptScreen'
import BurnTransition from './effects/motion/BurnTransition'

function HomePlaceholder() {
  return (
    <main>
      <p>Home coming soon.</p>
    </main>
  )
}

export default function App() {
  const [stage, setStage] = useState('intro')

  if (stage === 'intro') {
    return <IntroScreen onEnter={() => setStage('prompt')} />
  }

  if (stage === 'prompt') {
    return (
      <PromptScreen
        onBurn={() => setStage('burning')}
        onJustEnter={() => setStage('home')}
      />
    )
  }

  if (stage === 'burning') {
    return (
      <>
        <HomePlaceholder />
        <BurnTransition onDone={() => setStage('home')} />
      </>
    )
  }

  return <HomePlaceholder />
}
