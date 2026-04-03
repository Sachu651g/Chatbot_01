/**
 * DragonIcon — Eastern serpentine dragon
 * Long winding body, flowing mane, horned head, no legs
 * Inspired by Chinese/Eastern dragon style with glowing emerald theme
 */
export default function DragonIcon({ size = 80, animated = true, className = '' }) {
  return (
    <svg
      width={size}
      height={size * 0.6}
      viewBox="0 0 400 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`dragon-svg${animated ? " dragon-svg--animated" : ""} ${className}`.trim()}
      aria-label="Jarva dragon"
    >
      <defs>
        <linearGradient id="dg-body" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#00ff88"/>
          <stop offset="40%" stopColor="#00dd77"/>
          <stop offset="80%" stopColor="#00aa55"/>
          <stop offset="100%" stopColor="#007733"/>
        </linearGradient>
        <linearGradient id="dg-belly" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#88ffcc" stopOpacity="0.6"/>
          <stop offset="100%" stopColor="#00ff88" stopOpacity="0.3"/>
        </linearGradient>
        <linearGradient id="dg-fire" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#ff6600"/>
          <stop offset="50%" stopColor="#ffaa00"/>
          <stop offset="100%" stopColor="#ffff44" stopOpacity="0"/>
        </linearGradient>
        <linearGradient id="dg-horn" x1="0%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stopColor="#00cc66"/>
          <stop offset="100%" stopColor="#ffa500"/>
        </linearGradient>
        <filter id="dg-glow" x="-15%" y="-15%" width="130%" height="130%">
          <feGaussianBlur stdDeviation="3" result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <filter id="dg-glow-sm" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.5" result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <filter id="dg-fire-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="5" result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>

      {/* === SERPENTINE BODY — long winding S-curve === */}
      {/* Main body stroke — thick outer */}
      <path
        d="M 380 80
           C 340 60, 300 40, 260 55
           C 220 70, 200 100, 180 110
           C 160 120, 130 115, 110 125
           C 90 135, 75 155, 60 160
           C 45 165, 30 158, 20 150"
        stroke="url(#dg-body)"
        strokeWidth="22"
        fill="none"
        strokeLinecap="round"
        filter="url(#dg-glow)"
      />
      {/* Belly lighter stripe */}
      <path
        d="M 375 82
           C 336 63, 298 44, 260 58
           C 222 72, 202 101, 182 111
           C 162 121, 132 116, 112 126
           C 92 136, 77 155, 62 160
           C 48 165, 33 158, 22 150"
        stroke="url(#dg-belly)"
        strokeWidth="10"
        fill="none"
        strokeLinecap="round"
      />
      {/* Scale texture lines */}
      <path d="M 340 58 C 330 52, 320 50, 310 54" stroke="rgba(0,255,136,0.3)" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      <path d="M 300 48 C 290 44, 280 44, 272 50" stroke="rgba(0,255,136,0.3)" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      <path d="M 255 58 C 245 62, 238 68, 232 76" stroke="rgba(0,255,136,0.25)" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      <path d="M 210 98 C 202 104, 196 110, 190 116" stroke="rgba(0,255,136,0.25)" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      <path d="M 165 118 C 155 120, 146 120, 138 124" stroke="rgba(0,255,136,0.22)" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      <path d="M 108 128 C 98 134, 90 140, 84 148" stroke="rgba(0,255,136,0.22)" strokeWidth="1.5" fill="none" strokeLinecap="round"/>

      {/* === DORSAL SPINES along the back === */}
      <path d="M 355 62 L 358 48 L 361 62" fill="#00ff88" opacity="0.9"/>
      <path d="M 330 52 L 333 38 L 336 52" fill="#00ff88" opacity="0.85"/>
      <path d="M 305 46 L 308 32 L 311 46" fill="#ffa500" opacity="0.8"/>
      <path d="M 278 50 L 281 36 L 284 50" fill="#00ff88" opacity="0.8"/>
      <path d="M 252 62 L 255 48 L 258 62" fill="#00ff88" opacity="0.75"/>
      <path d="M 228 78 L 231 64 L 234 78" fill="#00ff88" opacity="0.7"/>
      <path d="M 205 96 L 208 82 L 211 96" fill="#ffa500" opacity="0.7"/>
      <path d="M 182 110 L 185 96 L 188 110" fill="#00ff88" opacity="0.65"/>
      <path d="M 158 118 L 161 104 L 164 118" fill="#00ff88" opacity="0.6"/>
      <path d="M 132 122 L 135 108 L 138 122" fill="#00ff88" opacity="0.55"/>
      <path d="M 106 130 L 109 116 L 112 130" fill="#00ff88" opacity="0.5"/>
      <path d="M 82 146 L 85 132 L 88 146" fill="#00ff88" opacity="0.45"/>

      {/* === FLOWING MANE / FIN along top === */}
      <path
        d="M 340 52 C 335 38, 325 28, 315 32 C 320 40, 328 46, 335 54"
        fill="rgba(0,255,136,0.35)" stroke="rgba(0,255,136,0.5)" strokeWidth="0.8"
      />
      <path
        d="M 295 44 C 290 30, 280 22, 270 26 C 275 34, 283 40, 290 48"
        fill="rgba(0,255,136,0.3)" stroke="rgba(0,255,136,0.45)" strokeWidth="0.8"
      />
      <path
        d="M 248 56 C 242 42, 232 34, 222 40 C 228 48, 236 54, 244 60"
        fill="rgba(0,255,136,0.28)" stroke="rgba(0,255,136,0.4)" strokeWidth="0.8"
      />
      <path
        d="M 200 92 C 194 78, 184 72, 176 78 C 182 86, 190 92, 196 98"
        fill="rgba(0,255,136,0.25)" stroke="rgba(0,255,136,0.38)" strokeWidth="0.8"
      />

      {/* === TAIL TIP — tapers to a point with curl === */}
      <path
        d="M 20 150 C 12 146, 8 140, 10 134 C 12 128, 18 126, 22 130 C 26 134, 24 140, 20 142"
        stroke="url(#dg-body)"
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M 10 134 L 6 128 L 12 132" fill="#00ff88" opacity="0.8"/>

      {/* === HEAD — elongated Eastern dragon head === */}
      {/* Main head shape */}
      <path
        d="M 380 80
           C 388 74, 394 66, 392 58
           C 390 50, 382 46, 374 48
           C 366 50, 360 56, 358 64
           C 356 72, 360 80, 368 84
           C 372 86, 378 84, 382 80
           Z"
        fill="url(#dg-body)"
        filter="url(#dg-glow)"
      />
      {/* Snout extension */}
      <path
        d="M 392 58 C 398 54, 406 52, 412 54 C 416 58, 414 64, 408 66 C 402 68, 396 64, 392 60"
        fill="url(#dg-body)"
        stroke="rgba(0,255,136,0.4)"
        strokeWidth="0.8"
      />
      {/* Lower jaw */}
      <path
        d="M 392 62 C 398 66, 406 68, 412 66 C 416 70, 412 76, 406 76 C 400 76, 394 70, 390 66"
        fill="#003d1a"
        stroke="rgba(0,255,136,0.3)"
        strokeWidth="0.8"
      />
      {/* Teeth */}
      <path d="M 400 54 L 398 59 L 402 54" fill="#c8ffe0" opacity="0.9"/>
      <path d="M 406 54 L 404 60 L 408 54" fill="#c8ffe0" opacity="0.85"/>
      <path d="M 400 68 L 398 63 L 402 68" fill="#c8ffe0" opacity="0.7"/>
      <path d="M 406 68 L 404 63 L 408 68" fill="#c8ffe0" opacity="0.65"/>

      {/* HORNS — two curved Eastern-style horns */}
      <path d="M 376 48 C 372 38, 368 28, 372 22 C 376 28, 378 38, 376 48" fill="url(#dg-horn)" stroke="rgba(255,165,0,0.4)" strokeWidth="0.8"/>
      <path d="M 384 46 C 382 36, 380 26, 385 20 C 388 26, 388 36, 384 46" fill="url(#dg-horn)" stroke="rgba(255,165,0,0.4)" strokeWidth="0.8"/>
      {/* Whiskers */}
      <path d="M 408 56 C 418 50, 428 48, 434 52" stroke="rgba(0,255,136,0.6)" strokeWidth="1.2" fill="none" strokeLinecap="round"/>
      <path d="M 408 62 C 418 62, 428 64, 432 68" stroke="rgba(0,255,136,0.5)" strokeWidth="1.2" fill="none" strokeLinecap="round"/>
      <path d="M 406 58 C 416 54, 424 52, 428 56" stroke="rgba(255,165,0,0.4)" strokeWidth="1" fill="none" strokeLinecap="round"/>

      {/* EYE */}
      <ellipse cx="378" cy="58" rx="5" ry="4"   fill="#ff5500" opacity="0.95"/>
      <ellipse cx="378" cy="58" rx="2"  ry="3.5" fill="#1a0000"/>
      <circle  cx="378" cy="58" r="1.2"           fill="#ff8800" opacity="0.9"/>
      <ellipse cx="378" cy="58" rx="7"  ry="5.5" fill="none" stroke="#ff4400" strokeWidth="1" opacity="0.5" className="dragon-eye-glow"/>

      {/* NOSTRIL */}
      <ellipse cx="410" cy="55" rx="1.5" ry="1" fill="#ff4400" opacity="0.8"/>

      {/* FIRE BREATH */}
      <g className="dragon-fire" filter="url(#dg-fire-glow)">
        <path d="M 412 58 C 424 54, 438 50, 450 46 C 436 54, 424 58, 416 60" fill="url(#dg-fire)" opacity="0.95"/>
        <path d="M 412 62 C 424 66, 438 70, 450 74 C 436 66, 424 62, 416 62" fill="url(#dg-fire)" opacity="0.75"/>
        <ellipse cx="432" cy="60" rx="14" ry="5" fill="#ff8800" opacity="0.2"/>
      </g>

      {/* CLAWS — small decorative claws mid-body */}
      <path d="M 220 118 C 216 126, 212 132, 210 138" stroke="url(#dg-body)" strokeWidth="6" fill="none" strokeLinecap="round"/>
      <path d="M 210 138 L 206 143 M 210 138 L 209 145 M 210 138 L 214 144" stroke="#00ff88" strokeWidth="1.5" strokeLinecap="round"/>
      <path d="M 240 112 C 238 120, 236 126, 234 132" stroke="url(#dg-body)" strokeWidth="6" fill="none" strokeLinecap="round"/>
      <path d="M 234 132 L 230 137 M 234 132 L 233 139 M 234 132 L 238 138" stroke="#00ff88" strokeWidth="1.5" strokeLinecap="round"/>

      {/* GLOW ORBS along body for magical effect */}
      <circle cx="320" cy="52" r="3" fill="#00ff88" opacity="0.4" filter="url(#dg-glow-sm)"/>
      <circle cx="260" cy="58" r="2.5" fill="#ffa500" opacity="0.35" filter="url(#dg-glow-sm)"/>
      <circle cx="200" cy="100" r="2.5" fill="#00ff88" opacity="0.35" filter="url(#dg-glow-sm)"/>
      <circle cx="140" cy="122" r="2" fill="#ffa500" opacity="0.3" filter="url(#dg-glow-sm)"/>
      <circle cx="80" cy="150" r="2" fill="#00ff88" opacity="0.3" filter="url(#dg-glow-sm)"/>
    </svg>
  )
}
