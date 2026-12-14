import { useEffect } from 'react'
import './burn.css'

const DURATION_MS = 1500

export default function BurnTransition({ onDone }) {
    useEffect(() => {
        const timer = setTimeout(onDone, DURATION_MS)
        return () => clearTimeout(timer)
    }, [onDone])

    return <div className="burn" aria-hidden="true" />
}