import { useEffect, useRef } from 'react'
import { FIRE_FRAGMENT, FIRE_VERTEX } from './fireShader'
import './fire.css'

const T_START = 1.6
const T_END = 9
const T_PER_SECOND = 1.7
const FADE_MS = 1000
const MAX_SCALE = 1.5

function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function createProgram(gl) {
    const program = gl.createProgram()
    for (const [type, code] of [
        [gl.VERTEX_SHADER, FIRE_VERTEX],
        [gl.FRAGMENT_SHADER, FIRE_FRAGMENT],
    ]) {
        const shader = gl.createShader(type)
        gl.shaderSource(shader, code)
        gl.compileShader(shader)
        gl.attachShader(program, shader)
    }
    gl.linkProgram(program)
    return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null
}

// Used when WebGL is unavailable: the page darkens in place, then continues.
function fadeToPage(canvas, onDone) {
    const ctx = canvas.getContext('2d')
    const start = performance.now()
    let frame = 0

    const tick = (now) => {
        const progress = Math.min((now - start) / FADE_MS, 1)
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        ctx.fillStyle = `rgba(13, 11, 11, ${progress})`
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        if (progress < 1) {
            frame = requestAnimationFrame(tick)
        } else {
            onDone()
        }
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
}

export default function FireBurn({ onDone }) {
    const canvasRef = useRef(null)
    const onDoneRef = useRef(onDone)

    useEffect(() => {
        onDoneRef.current = onDone
    }, [onDone])

    useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return undefined

        const finish = () => onDoneRef.current()

        if (prefersReducedMotion()) {
            finish()
            return undefined
        }

        const width = document.documentElement.clientWidth
        const height = document.documentElement.clientHeight
        const scale = Math.min(window.devicePixelRatio || 1, MAX_SCALE)
        canvas.width = Math.round(width * scale)
        canvas.height = Math.round(height * scale)

        const gl = canvas.getContext('webgl')
        const program = gl && createProgram(gl)
        if (!program) return fadeToPage(canvas, finish)

        gl.useProgram(program)
        gl.viewport(0, 0, canvas.width, canvas.height)

        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
        gl.enableVertexAttribArray(0)
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)

        gl.uniform2f(gl.getUniformLocation(program, 'R'), canvas.width, canvas.height)
        const timeLocation = gl.getUniformLocation(program, 't')

        let frame = 0
        let start = null

        const tick = (now) => {
            if (start === null) start = now
            const t = T_START + ((now - start) / 1000) * T_PER_SECOND

            gl.uniform1f(timeLocation, t)
            gl.drawArrays(gl.TRIANGLES, 0, 3)

            if (t < T_END) {
                frame = requestAnimationFrame(tick)
            } else {
                finish()
            }
        }

        frame = requestAnimationFrame(tick)
        return () => cancelAnimationFrame(frame)
    }, [])

    return <canvas ref={canvasRef} className="fire" aria-hidden="true" />
}