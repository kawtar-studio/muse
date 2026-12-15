import { PAGES } from '../../data/navigation'
import './site-nav.css'

const LEFT = ['home', 'agora']
const RIGHT = ['essays', 'about']

export default function SiteNav({ current, onNavigate }) {
    const links = (ids) =>
        ids
            .map((id) => PAGES.find((page) => page.id === id))
            .filter(Boolean)
            .map((page) => (
                <li key={page.id}>
                    <button
                        type="button"
                        className="site-nav__link"
                        aria-current={current === page.id ? 'page' : undefined}
                        onClick={() => onNavigate(page.id)}
                    >
                        {page.label}
                    </button>
                </li>
            ))

    return (
        <header className="site-header">
            <nav className="site-nav site-nav--left" aria-label="Main">
                <ul className="site-nav__list">{links(LEFT)}</ul>
            </nav>

            <button type="button" className="site-logo" onClick={() => onNavigate('home')}>
                MUSE
            </button>

            <nav className="site-nav site-nav--right" aria-label="Secondary">
                <ul className="site-nav__list">{links(RIGHT)}</ul>
            </nav>
        </header>
    )
}