import heroPlanetImg from '../../assets/images/hero-planet.png'

export function OrbitalVisual() {
  return (
    <div className="lg:col-span-5 flex items-center justify-center relative">
      <div className="relative w-full max-w-md aspect-square flex items-center justify-center animate-float">
        <svg
          viewBox="0 0 420 420"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="blue-horizon" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1C39BB" />
              <stop offset="100%" stopColor="#00D9FF" />
            </linearGradient>
            <linearGradient id="cosmic-fusion" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#8B5CF6" />
              <stop offset="100%" stopColor="#00D9FF" />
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
            <circle cx="388" cy="148" r="5" fill="#00D9FF" />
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
            <circle cx="62" cy="128" r="4" fill="#8B5CF6" />
          </g>
          <circle
            cx="210"
            cy="210"
            r="154"
            fill="none"
            stroke="#1C39BB"
            strokeWidth="1"
            opacity="0.45"
          />
        </svg>

        <div className="w-64 h-64 md:w-80 md:h-80 rounded-full overflow-hidden border border-secondary/40 bg-surface-container relative z-10">
          <img
            src={heroPlanetImg}
            alt="Futuristic 3D digital planet with Persian Blue and Aqua Blue orbital rings"
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </div>
  )
}
