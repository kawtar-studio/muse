import portrait from '../../assets/portrait.png'
import roseLeft from '../../assets/rose-left.png'
import roseBottom from '../../assets/rose-bottom.png'
import roseRight from '../../assets/rose-right.png'
import './home.css'

export default function HomePage({ onNavigate }) {
    return (
        <section className="home">
            <div className="home__art" aria-hidden="true">
                <div className="home__portrait"><img src={portrait} alt="" /></div>
                <img className="home__rose home__rose--tl" src={roseLeft} alt="" />
                <img className="home__rose home__rose--bl" src={roseBottom} alt="" />
                <img className="home__rose home__rose--br" src={roseRight} alt="" />
            </div>

            <h1 className="home__title">
                <span>the beauty</span>
                <span>of a <em>rebellious</em></span>
                <span>mind</span>
            </h1>

            <p className="home__tagline">essays. dissent. culture.</p>

            <button type="button" className="home__cta" onClick={() => onNavigate('agora')}>
                <span>What should we discuss next?</span>
                <span className="home__cta-arrow" aria-hidden="true">→</span>
            </button>
        </section>
    )
}