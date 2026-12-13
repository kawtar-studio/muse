import liberty from '../../assets/liberty.jpg'
import './intro.css'

export default function IntroScreen({ onEnter }) {
  return (
    <section className="intro" aria-labelledby="intro-title">
      <img
      
        className="intro__image"
        src={liberty}
        alt=""
        aria-hidden="true"
      />
      <div className="intro__veil" aria-hidden="true" />

      <div className="intro__content">
        <h1 id="intro-title" className="intro__title">
          Think beyond the accepted
        </h1>

        <button type="button" className="intro__enter" onClick={onEnter}>
          Enter MUSE <span aria-hidden="true">→</span>
        </button>

        <p className="intro__tagline">Read · Question · Rebel</p>
      </div>
    </section>
  )
}