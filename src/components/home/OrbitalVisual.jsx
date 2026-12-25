import heroPlanetImg from '../../assets/images/hero-planet.png'

export function OrbitalVisual() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 flex items-center justify-center lg:justify-end lg:pr-12 z-0 overflow-hidden"
    >
      <div className="relative w-72 sm:w-96 lg:w-[440px] aspect-square flex items-center justify-center animate-float opacity-40 sm:opacity-55 lg:opacity-85">
        <svg
          viewBox="0 0 420 420"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          <defs>
            <linearGradient id="blue-horizon" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#7D25C8" />
              <stop offset="100%" stopColor="#B25BE4" />
            </linearGradient>
            <linearGradient id="cosmic-fusion" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#CE9DE4" />
              <stop offset="100%" stopColor="#C4C5D2" />
            </linearGradient>
          </defs>
          <g className="animate-orbit-slow">
            <ellipse
              cx="210"
              cy="210"
              rx="196"
              ry="74"
              transform="rotate(-24 210 210)"
              fill="none"
              stroke="url(#blue-horizon)"
              strokeWidth="1.5"
              strokeDasharray="8 6"
              opacity="0.8"
            />
            <circle cx="388" cy="148" r="5" fill="#B25BE4" />
          </g>
          <g className="animate-orbit-reverse">
            <ellipse
              cx="210"
              cy="210"
              rx="176"
              ry="62"
              transform="rotate(32 210 210)"
              fill="none"
              stroke="url(#cosmic-fusion)"
              strokeWidth="1.25"
              opacity="0.7"
            />
            <circle cx="62" cy="128" r="4" fill="#CE9DE4" />
          </g>
          <circle
            cx="210"
            cy="210"
            r="154"
            fill="none"
            stroke="#561F98"
            strokeWidth="1"
            opacity="0.45"
          />
        </svg>

        <div className="w-52 h-52 sm:w-72 sm:h-72 lg:w-80 lg:h-80 rounded-full overflow-hidden border border-secondary/40 bg-surface-container relative z-10">
          <img
            src={heroPlanetImg}
            alt=""
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Subtle contrast scrim so hero typography stays sharp over the planet */}
      <div className="absolute inset-0 bg-gradient-to-r from-surface/90 via-surface/65 to-surface/20 lg:via-surface/50 lg:to-transparent" />
    </div>
  )
}
