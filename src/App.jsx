import { useRef, useState } from 'react'
import IntroScreen from './pages/entrance/IntroScreen'
import PromptScreen from './pages/entrance/PromptScreen'
import FireBurn from './effects/webgl/FireBurn'
import SiteNav from './components/navigation/SiteNav'
import Footer from './components/layout/Footer'
import HomePage from './pages/home/HomePage'
import { PAGES } from './data/navigation'

function PagePlaceholder({ page }) {
  const label = PAGES.find((item) => item.id === page)?.label ?? page
  return (
    <main className="page-placeholder">
      <p>{label} is coming soon.</p>
    </main>
  )
}

export default function App() {
  const [stage, setStage] = useState('intro')
  const [page, setPage] = useState('home')
  const stageRef = useRef(null)

  if (stage === 'intro') {
    return <IntroScreen onEnter={() => setStage('prompt')} />
  }

  const showPrompt = stage === 'prompt' || stage === 'burning'

  return (
    <>
      <SiteNav current={page} onNavigate={setPage} />
      {page === 'home' ? <HomePage onNavigate={setPage} /> : <PagePlaceholder page={page} />}
      <Footer />

      {showPrompt && (
        <div ref={stageRef} className="stage">
          <PromptScreen
            onBurn={() => setStage('burning')}
            onJustEnter={() => setStage('site')}
          />
        </div>
      )}

      {stage === 'burning' && (
        <FireBurn source={stageRef} onDone={() => setStage('site')} />
      )}
    </>
  )
}