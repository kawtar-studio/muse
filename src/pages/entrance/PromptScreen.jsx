import { useState } from 'react'
import liberty from '../../assets/liberty.jpg'
import './prompt.css'

const MAX_LENGTH = 140

export default function PromptScreen({ onBurn, onJustEnter }) {
    const [thought, setThought] = useState('')

    return (
        <section className="prompt" aria-labelledby="prompt-title">
            <img
                className="prompt__image"
                src={liberty}
                alt=""
                aria-hidden="true"
            />
            <div className="prompt__veil" aria-hidden="true" />

            <div className="prompt__content">
                <h1 id="prompt-title" className="prompt__title">
                    What should we discuss next?
                </h1>

                <textarea
                    className="prompt__input"
                    aria-label="Your thought"
                    value={thought}
                    maxLength={MAX_LENGTH}
                    rows={4}
                    placeholder="Write a thought…"
                    onChange={(event) => setThought(event.target.value)}
                />

                <div className="prompt__actions">
                    <button type="button" className="prompt__burn" onClick={() => onBurn()}>
                        Let it burn
                    </button>
                    <button type="button" className="prompt__skip" onClick={onJustEnter}>
                        Just enter
                    </button>
                </div>
            </div>
        </section>
    )
}