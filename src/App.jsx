import { useState } from 'react'
import IntroScreen from './pages/entrance/IntroScreen'
import PromptScreen from './pages/entrance/PromptScreen'
import FireBurn from './effects/webgl/FireBurn'

function HomePlaceholder() {
  return (
    <main className="home-enter">
      <p>Home coming soon.</p>
    </main>
  )
}

export default function App() {
  const [stage, setStage] = useState('intro')

  if (stage === 'intro') {
    return <IntroScreen onEnter={() => setStage('prompt')} />
  }

  if (stage === 'home') {
    return <HomePlaceholder />
  }

  return (
    <>
      <div className="stage">
        <PromptScreen
          onBurn={() => setStage('burning')}
          onJustEnter={() => setStage('home')}
        />
      </div>
      {stage === 'burning' && <FireBurn onDone={() => setStage('home')} />}
    </>
  )
}