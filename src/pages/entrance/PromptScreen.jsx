import { useState } from 'react'
import liberty from '../../assets/liberty.jpg'
import './prompt.css'

export default function PromptScreen({ onBurn, onJustEnter }) {
    const [thought, setThought] = useState('')

    return (
        <section className="prompt">
            <img className="prompt__image" src={liberty} alt="" />
            <div className="prompt__veil" />

            <div className="prompt__content">
                <h1 className="prompt__title">What haven't we dared to say</h1>

                <textarea
                    className="prompt__input"
                    aria-label="Your thought"
                    value={thought}
                    rows={4}
                    placeholder="Something on your mind ?"
                    onChange={(event) => setThought(event.target.value.slice(0, 140))}
                />

                <div className="prompt__actions">
                    <button type="button" className="prompt__burn" onClick={() => onBurn()}>
                        Fuel it
                    </button>
                    <button type="button" className="prompt__skip" onClick={onJustEnter}>
                        Just enter
                    </button>
                </div>
            </div>
        </section>
    )
}