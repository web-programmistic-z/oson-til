import { useRef } from 'react'
import './SnowEffects.css'

const fallingSnowflakes = Array.from({ length: 36 }, (_, index) => ({
  id: index,
  left: `${(index * 31) % 100}%`,
  delay: `${-((index * 13) % 19)}s`,
  duration: `${12 + (index * 7) % 15}s`,
  size: `${12 + (index * 5) % 14}px`,
  drift: `${((index % 7) - 3) * 13}px`,
  opacity: `${0.55 + (index % 4) * 0.12}`,
}))

export const SnowfallEffect = ({ fast }) => (
  <div className="snowfall-overlay" aria-hidden="true">
    {fallingSnowflakes.map((flake) => (
      <span
        key={flake.id}
        className="falling-snowflake"
        style={{
          left: flake.left,
          animationDelay: flake.delay,
          animationDuration: fast ? '2.4s' : flake.duration,
          fontSize: flake.size,
          opacity: flake.opacity,
          '--snow-drift': flake.drift,
        }}
      >
        ❄
      </span>
    ))}
  </div>
)

export const SnowPlayground = ({ snowballCount, onRollSnow, onEnableMotion, message }) => {
  const pointerStart = useRef(null)
  const suppressClick = useRef(false)

  const handlePointerDown = (event) => {
    pointerStart.current = { x: event.clientX, y: event.clientY }
    event.currentTarget.setPointerCapture(event.pointerId)
    onEnableMotion()
  }

  const handlePointerUp = (event) => {
    const start = pointerStart.current
    pointerStart.current = null
    if (!start) return

    const deltaX = event.clientX - start.x
    const deltaY = event.clientY - start.y
    if (Math.abs(deltaX) >= 32 && Math.abs(deltaX) > Math.abs(deltaY) * 1.2) {
      suppressClick.current = true
      onRollSnow()
      window.setTimeout(() => {
        suppressClick.current = false
      }, 0)
    }
  }

  const handleClick = () => {
    if (suppressClick.current) {
      suppressClick.current = false
      return
    }
    onRollSnow()
  }

  const snowmanPieces = [
    { className: 'snowball-base', visible: snowballCount >= 1 },
    { className: 'snowball-middle', visible: snowballCount >= 2 },
    { className: 'snowball-head', visible: snowballCount >= 3 },
  ]

  return (
    <button
      type="button"
      className="snow-playground"
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        pointerStart.current = null
      }}
      onClick={handleClick}
      aria-label={`Qorni surib qorbola yasash. ${snowballCount} / 3`}
    >
      <span className="snowman-build" aria-hidden="true">
        {snowmanPieces.filter((piece) => piece.visible).map((piece) => (
          <span key={piece.className} className={`snowball-piece ${piece.className}`} />
        ))}
        {snowballCount >= 3 && (
          <span className="snowman-face">
            <span className="snowman-eye snowman-eye-left" />
            <span className="snowman-eye snowman-eye-right" />
            <span className="snowman-nose" />
            <span className="snowman-smile" />
          </span>
        )}
      </span>
      <span className="snow-playground-hint" aria-live="polite">
        {snowballCount >= 3
          ? 'Qorbola tayyor! Yana suring.'
          : `Qorni chap-o‘ngga suring — qorbola ${snowballCount}/3`}
      </span>
      {message && <span className="snow-motion-message">{message}</span>}
    </button>
  )
}
