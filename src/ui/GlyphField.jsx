import { useEffect, useRef } from 'react'

// Draw the letters once, then move three cached layers at different speeds.
// The decorative field never handles input or reads page content.
const CHARS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
const CELL_W = 12.5
const CELL_H = 26
const FPS = 24
const SPEEDS = [16, 25, 35]
const MARGIN = CELL_W * 2
const MAX_PIXELS = 2_000_000

const pick = () => CHARS[(Math.random() * CHARS.length) | 0]

export default function GlyphField() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let width = 0, height = 0, tileHeight = 0, layers = []
    let raf = 0, timer = 0, resizeTimer = 0, last = 0, elapsed = 0
    let paused = false
    try { paused = localStorage.getItem('portfolio-background-paused') === 'true' } catch {}

    const resize = () => {
      width = innerWidth
      height = innerHeight
      // Bound raster memory even on large Retina displays.
      const dpr = Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(MAX_PIXELS / (width * height)))
      canvas.width = Math.ceil(width * dpr)
      canvas.height = Math.ceil(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const cols = Math.ceil((width + MARGIN * 2) / CELL_W)
      const rows = Math.ceil(height / CELL_H) + 2
      tileHeight = rows * CELL_H
      layers = SPEEDS.map((speed, layer) => {
        const image = document.createElement('canvas')
        image.width = Math.ceil((width + MARGIN * 2) * dpr)
        image.height = Math.ceil(tileHeight * dpr)
        const brush = image.getContext('2d')
        if (!brush) return null
        brush.setTransform(dpr, 0, 0, dpr, 0, 0)
        brush.font = '13px ui-monospace, SFMono-Regular, Menlo, monospace'
        brush.textBaseline = 'middle'
        for (let x = layer; x < cols; x += SPEEDS.length) {
          for (let y = 0; y < rows; y++) {
            const wave = (Math.sin(x * 0.13 + y * 0.19 + layer) + 1) / 2
            brush.fillStyle = `rgba(239,237,230,${0.025 + wave ** 4 * 0.085})`
            brush.fillText(pick(), x * CELL_W, y * CELL_H + CELL_H / 2)
          }
        }
        return { image, speed, phase: layer * 2.1 }
      }).filter(Boolean)
      draw()
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height)
      for (const { image, speed, phase } of layers) {
        const x = -MARGIN + Math.sin(elapsed * 0.24 + phase) * 8
        const y = (elapsed * speed + phase * CELL_H) % tileHeight
        const w = width + MARGIN * 2
        ctx.drawImage(image, x, y - tileHeight, w, tileHeight)
        ctx.drawImage(image, x, y, w, tileHeight)
      }
    }

    const stop = () => {
      clearTimeout(timer)
      cancelAnimationFrame(raf)
      timer = raf = 0
    }

    const schedule = () => {
      if (paused || document.hidden || motion.matches) { canvas.dataset.motion = 'paused'; return }
      canvas.dataset.motion = 'running'
      timer = window.setTimeout(() => {
        timer = 0
        raf = requestAnimationFrame(now => {
          raf = 0
          if (paused || document.hidden || motion.matches) return
          elapsed += Math.min(Math.max(0, now - last) / 1000, 0.1)
          last = now
          draw()
          schedule()
        })
      }, 1000 / FPS)
    }

    const syncMotion = () => {
      stop()
      last = performance.now()
      schedule()
    }

    const queueResize = () => {
      clearTimeout(resizeTimer)
      resizeTimer = window.setTimeout(resize, 100)
    }

    const onPause = event => { paused = event.detail?.paused === true; syncMotion() }
    resize()
    addEventListener('resize', queueResize)
    addEventListener('portfolio:background-motion', onPause)
    document.addEventListener('visibilitychange', syncMotion)
    motion.addEventListener('change', syncMotion)
    syncMotion()
    return () => {
      stop()
      clearTimeout(resizeTimer)
      removeEventListener('resize', queueResize)
      removeEventListener('portfolio:background-motion', onPause)
      document.removeEventListener('visibilitychange', syncMotion)
      motion.removeEventListener('change', syncMotion)
    }
  }, [])

  return <canvas ref={ref} className="glyph-field" aria-hidden="true" />
}
