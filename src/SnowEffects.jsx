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

