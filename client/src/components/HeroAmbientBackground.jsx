/**
 * Minimal, continuous ambient background animation for the Hero section.
 * Combines a softly drifting cerulean/berry aurora gradient field with
 * ultra-fine continuous acoustic wave lines inspired by Royal's ultrasound mark.
 */
export default function HeroAmbientBackground() {
  return (
    <div className="hero-ambient" aria-hidden="true">
      {/* Subtle architectural dot-grid field */}
      <div className="hero-dot-grid" />

      {/* Continuous soft drifting aurora light clouds */}
      <div className="hero-aurora hero-aurora-1" />
      <div className="hero-aurora hero-aurora-2" />
      <div className="hero-aurora hero-aurora-3" />

      {/* Minimalist continuous flowing diagnostic wave lines */}
      <svg
        className="hero-waves-svg"
        viewBox="0 0 1440 520"
        fill="none"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="royalWaveA" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0088cc" stopOpacity="0" />
            <stop offset="25%" stopColor="#0095da" stopOpacity="0.28" />
            <stop offset="65%" stopColor="#9e1b63" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#0088cc" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="royalWaveB" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#9e1b63" stopOpacity="0" />
            <stop offset="30%" stopColor="#0ea5e9" stopOpacity="0.24" />
            <stop offset="75%" stopColor="#0088cc" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#9e1b63" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="royalPulse" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0095da" stopOpacity="0" />
            <stop offset="50%" stopColor="#0095da" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#9e1b63" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="royalPulsePink" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#9e1b63" stopOpacity="0" />
            <stop offset="50%" stopColor="#c02678" stopOpacity="0.62" />
            <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Wave track 1: gentle wide acoustic flow */}
        <g className="wave-drift-slow">
          <path
            d="M-120 135 C 140 65, 360 205, 640 130 C 920 55, 1180 190, 1560 115"
            stroke="url(#royalWaveA)"
            strokeWidth="1.6"
          />
          <path
            d="M-120 135 C 140 65, 360 205, 640 130 C 920 55, 1180 190, 1560 115"
            stroke="url(#royalPulse)"
            strokeWidth="2.2"
            strokeLinecap="round"
            pathLength="1000"
            className="wave-beam wave-beam-1"
          />
        </g>

        {/* Wave track 2: harmonic secondary ribbon */}
        <g className="wave-drift-med">
          <path
            d="M-120 265 C 190 335, 440 185, 760 260 C 1040 325, 1270 195, 1560 250"
            stroke="url(#royalWaveB)"
            strokeWidth="1.4"
          />
          <path
            d="M-120 265 C 190 335, 440 185, 760 260 C 1040 325, 1270 195, 1560 250"
            stroke="url(#royalPulsePink)"
            strokeWidth="2"
            strokeLinecap="round"
            pathLength="1000"
            className="wave-beam wave-beam-2"
          />
        </g>

        {/* Wave track 3: soft lower horizon wave */}
        <g className="wave-drift-rev">
          <path
            d="M-120 395 C 220 330, 480 450, 810 385 C 1100 325, 1300 435, 1560 375"
            stroke="url(#royalWaveA)"
            strokeWidth="1.25"
            opacity="0.78"
          />
          <path
            d="M-120 395 C 220 330, 480 450, 810 385 C 1100 325, 1300 435, 1560 375"
            stroke="url(#royalPulse)"
            strokeWidth="1.8"
            strokeLinecap="round"
            pathLength="1000"
            className="wave-beam wave-beam-3"
          />
        </g>
      </svg>
    </div>
  );
}
