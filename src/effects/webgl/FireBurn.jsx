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

// Used when WebGL is unavailable: the prompt fades out and reveals the page.
function fadeOut(element, finish) {
    element.style.transition = `opacity ${FADE_MS}ms ease`
    element.style.opacity = '0'
    const timer = setTimeout(finish, FADE_MS)
    return () => clearTimeout(timer)
}

function wrapLines(ctx, text, maxWidth) {
    const lines = []
    for (const paragraph of text.split('\n')) {
        let line = ''
        for (const word of paragraph.split(' ')) {
            const test = line ? `${line} ${word}` : word
            if (line && ctx.measureText(test).width > maxWidth) {
                lines.push(line)
                line = word
            } else {
                line = test
            }
        }
        lines.push(line)
    }
    return lines
}

function innerBox(rect, style) {
    const left = parseFloat(style.borderLeftWidth) + parseFloat(style.paddingLeft)
    const right = parseFloat(style.borderRightWidth) + parseFloat(style.paddingRight)
    const top = parseFloat(style.borderTopWidth) + parseFloat(style.paddingTop)
    const bottom = parseFloat(style.borderBottomWidth) + parseFloat(style.paddingBottom)
    return {
        left: rect.left + left,
        top: rect.top + top,
        width: rect.width - left - right,
        height: rect.height - top - bottom,
    }
}

function drawText(ctx, text, style, box, { align = 'left', centered = false } = {}) {
    const content = style.textTransform === 'uppercase' ? text.toUpperCase() : text
    ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
    ctx.fillStyle = style.color
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    if ('letterSpacing' in ctx && style.letterSpacing !== 'normal') {
        ctx.letterSpacing = style.letterSpacing
    }

    const lineHeight = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.2
    const lines = wrapLines(ctx, content, box.width)
    const top = centered ? box.top + (box.height - lines.length * lineHeight) / 2 : box.top

    lines.forEach((line, i) => {
        const width = ctx.measureText(line).width
        const x = align === 'center' ? box.left + (box.width - width) / 2 : box.left
        ctx.fillText(line, x, top + lineHeight * (i + 0.5))
    })

    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'
}

function paintBackground(ctx, rect, style) {
    if (style.backgroundColor === 'rgba(0, 0, 0, 0)') return
    ctx.fillStyle = style.backgroundColor
    ctx.fillRect(rect.left, rect.top, rect.width, rect.height)
}

function drawCover(ctx, img) {
    const rect = img.getBoundingClientRect()
    const style = getComputedStyle(img)
    const [posX, posY] = style.objectPosition.split(' ').map((v) => parseFloat(v) / 100)
    const scale = Math.max(rect.width / img.naturalWidth, rect.height / img.naturalHeight)
    const drawWidth = img.naturalWidth * scale
    const drawHeight = img.naturalHeight * scale

    ctx.filter = style.filter
    ctx.drawImage(
        img,
        rect.left + (rect.width - drawWidth) * posX,
        rect.top + (rect.height - drawHeight) * posY,
        drawWidth,
        drawHeight
    )
    ctx.filter = 'none'
}

function drawVeil(ctx, width, height) {
    const linear = ctx.createLinearGradient(0, 0, 0, height)
    linear.addColorStop(0, 'rgba(110, 42, 49, 0.1)')
    linear.addColorStop(1, 'rgba(13, 11, 11, 0.6)')
    ctx.fillStyle = linear
    ctx.fillRect(0, 0, width, height)

    const radial = ctx.createRadialGradient(
        width / 2,
        height / 2,
        0,
        width / 2,
        height / 2,
        Math.hypot(width, height) / 2
    )
    radial.addColorStop(0, 'rgba(13, 11, 11, 0.25)')
    radial.addColorStop(0.8, 'rgba(13, 11, 11, 0.6)')
    radial.addColorStop(1, 'rgba(13, 11, 11, 0.6)')
    ctx.fillStyle = radial
    ctx.fillRect(0, 0, width, height)
}

function drawSnapshot(element, width, height, scale) {
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(width * scale)
    canvas.height = Math.round(height * scale)
    const ctx = canvas.getContext('2d')
    ctx.setTransform(scale, 0, 0, scale, 0, 0)

    ctx.fillStyle = '#0d0b0b'
    ctx.fillRect(0, 0, width, height)

    const img = element.querySelector('img')
    if (img && img.complete && img.naturalWidth) drawCover(ctx, img)
    drawVeil(ctx, width, height)

    for (const el of element.querySelectorAll('h1, textarea, button')) {
        const rect = el.getBoundingClientRect()
        const style = getComputedStyle(el)

        if (el.tagName === 'BUTTON') {
            paintBackground(ctx, rect, style)
            drawText(ctx, el.textContent.trim(), style, innerBox(rect, style), {
                align: 'center',
                centered: true,
            })
        } else if (el.tagName === 'TEXTAREA') {
            paintBackground(ctx, rect, style)
            if (el.value) drawText(ctx, el.value, style, innerBox(rect, style))
        } else {
            drawText(ctx, el.textContent, style, innerBox(rect, style), { align: 'center' })
        }
    }

    return canvas
}

export default function FireBurn({ source, onDone }) {
    const canvasRef = useRef(null)
    const onDoneRef = useRef(onDone)

    useEffect(() => {
        onDoneRef.current = onDone
    }, [onDone])

    useEffect(() => {
        const canvas = canvasRef.current
        const element = source.current
        if (!canvas || !element) return undefined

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
        if (!program) return fadeOut(element, finish)

        const snapshot = drawSnapshot(element, width, height, scale)

        gl.useProgram(program)
        gl.viewport(0, 0, canvas.width, canvas.height)

        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
        gl.enableVertexAttribArray(0)
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)

        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, snapshot)

        gl.uniform2f(gl.getUniformLocation(program, 'R'), canvas.width, canvas.height)
        const timeLocation = gl.getUniformLocation(program, 't')

        let frame = 0
        let start = null
        let hidden = false

        const tick = (now) => {
            if (start === null) start = now
            const t = T_START + ((now - start) / 1000) * T_PER_SECOND

            gl.uniform1f(timeLocation, t)
            gl.drawArrays(gl.TRIANGLES, 0, 3)

            // Hide the live prompt only after the first fire frame is on screen.
            if (!hidden) {
                element.style.visibility = 'hidden'
                hidden = true
            }

            if (t < T_END) {
                frame = requestAnimationFrame(tick)
            } else {
                finish()
            }
        }

        frame = requestAnimationFrame(tick)

        return () => {
            cancelAnimationFrame(frame)
            element.style.visibility = ''
        }
    }, [source])

    return <canvas ref={canvasRef} className="fire" aria-hidden="true" />
}