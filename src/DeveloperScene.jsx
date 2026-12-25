// Each row is a line of "code": [indent, [width, colour], ...]
const codeRows = [
  [0, [44, '#ffb86b'], [70, '#f2f0e8']],
  [16, [58, '#c9d7e6'], [34, '#e7c9b8']],
  [16, [30, '#ffb86b'], [84, '#f2f0e8']],
  [32, [72, '#e7c9b8'], [26, '#c9d7e6']],
  [32, [46, '#f2f0e8'], [50, '#ffb86b']],
  [16, [38, '#c9d7e6']],
  [0, [18, '#ffb86b']],
]

const symbols = [
  { text: '</>', x: 52, y: 330 },
  { text: '{ }', x: 338, y: 316 },
  { text: ';', x: 88, y: 296 },
  { text: '( )', x: 304, y: 340 },
]

export default function DeveloperScene({ className = '' }) {
  return (
    <svg viewBox="0 0 400 500" role="img" aria-label="Illustration of a developer typing code on a laptop" className={`dev-scene ${className}`} preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="dev-room" cx="50%" cy="62%" r="65%"><stop offset="0" stopColor="#c23c7c" /><stop offset=".55" stopColor="#4a1766" /><stop offset="1" stopColor="#1d0b33" /></radialGradient>
        <radialGradient id="dev-glow"><stop offset="0" stopColor="#ffb86b" stopOpacity=".55" /><stop offset="1" stopColor="#ffb86b" stopOpacity="0" /></radialGradient>
        <linearGradient id="dev-lid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e9e8e1" /><stop offset="1" stopColor="#b9bbb0" /></linearGradient>
      </defs>
      <rect width="400" height="500" fill="url(#dev-room)" />

      <g className="dev-window">
        <rect x="84" y="50" width="232" height="164" rx="14" fill="#160a26" stroke="#f2f0e8" strokeOpacity=".18" />
        <circle cx="102" cy="67" r="4" fill="#efc4c0" /><circle cx="115" cy="67" r="4" fill="#f0dfa6" /><circle cx="128" cy="67" r="4" fill="#ffb86b" />
        {codeRows.map(([indent, ...parts], row) => {
          let x = 104 + indent
          return (
            <g key={row} className="dev-line" style={{ animationDelay: `${row * 0.55}s` }}>
              {parts.map(([width, fill], part) => {
                const left = x
                x += width + 8
                return <rect key={part} x={left} y={86 + row * 16} width={width} height="6" rx="3" fill={fill} />
              })}
            </g>
          )
        })}
      </g>

      {symbols.map((symbol, index) => <text key={symbol.text} x={symbol.x} y={symbol.y} textAnchor="middle" className="dev-symbol" style={{ animationDelay: `${index * -1.1}s` }}>{symbol.text}</text>)}

      <g className="dev-body">
        <path d="M108 440 C106 366 134 340 176 330 L224 330 C266 340 294 366 292 440 Z" fill="#d6407f" />
        <path d="M172 331 C178 356 222 356 228 331 L220 322 L180 322 Z" fill="#a82c63" />
        <path d="M184 298 h32 v30 c0 14 -32 14 -32 0 Z" fill="#a86f4d" />
        <path d="M188 347 v26 M212 347 v26" stroke="#e9e8e1" strokeWidth="3" strokeLinecap="round" />
        <g className="dev-head">
          <ellipse cx="156" cy="266" rx="8" ry="12" fill="#a86f4d" /><ellipse cx="244" cy="266" rx="8" ry="12" fill="#a86f4d" />
          <path d="M158 246 C158 214 242 214 242 246 V274 C242 302 222 318 200 318 C178 318 158 302 158 274 Z" fill="#c18660" />
          <path d="M154 254 C146 210 176 192 206 196 C240 194 256 220 246 254 C242 240 236 234 226 231 C206 238 184 236 172 230 C162 236 158 244 154 254 Z" fill="#1c1a17" />
          <path d="M150 256 C146 172 254 172 250 256" fill="none" stroke="#f4f3ee" strokeWidth="7" strokeLinecap="round" />
          <rect x="141" y="248" width="17" height="34" rx="8" fill="#ffb86b" /><rect x="242" y="248" width="17" height="34" rx="8" fill="#ffb86b" />
          <g className="dev-eyes" fill="#1c1a17"><circle cx="182" cy="267" r="4" /><circle cx="218" cy="267" r="4" /></g>
          <g fill="#ffb86b" fillOpacity=".14" stroke="#1c1a17" strokeWidth="3"><rect x="166" y="254" width="30" height="25" rx="9" /><rect x="204" y="254" width="30" height="25" rx="9" /><path d="M196 264 h8" /></g>
          <path d="M191 296 Q200 303 209 296" fill="none" stroke="#7d4c32" strokeWidth="3" strokeLinecap="round" />
        </g>
      </g>

      <ellipse className="dev-glow" cx="200" cy="350" rx="130" ry="74" fill="url(#dev-glow)" />

      <g className="dev-arm"><path d="M124 372 C92 400 90 430 118 437 L142 437" fill="none" stroke="#c2386f" strokeWidth="28" strokeLinecap="round" strokeLinejoin="round" /><circle cx="146" cy="436" r="12" fill="#c18660" /></g>
      <g className="dev-arm dev-arm-right"><path d="M276 372 C308 400 310 430 282 437 L258 437" fill="none" stroke="#c2386f" strokeWidth="28" strokeLinecap="round" strokeLinejoin="round" /><circle cx="254" cy="436" r="12" fill="#c18660" /></g>

      <rect y="446" width="400" height="54" fill="#d9b99f" /><rect y="446" width="400" height="6" fill="#efd3bd" />
      <path d="M140 352 h120 a9 9 0 0 1 9 8 l7 82 h-152 l7 -82 a9 9 0 0 1 9 -8 Z" fill="url(#dev-lid)" />
      <rect x="112" y="440" width="176" height="9" rx="4.5" fill="#8f9287" />
      <text x="200" y="409" textAnchor="middle" className="dev-logo">M.</text>

      <g>
        <path className="dev-steam" d="M338 404 q-7 -9 0 -18 t0 -18" /><path className="dev-steam dev-steam-late" d="M350 404 q-7 -9 0 -18 t0 -18" />
        <path d="M360 420 h7 a9 9 0 0 1 0 18 h-7" fill="none" stroke="#e7c9b8" strokeWidth="5" />
        <path d="M326 412 h36 v28 a9 9 0 0 1 -9 9 h-18 a9 9 0 0 1 -9 -9 Z" fill="#e7c9b8" />
      </g>
    </svg>
  )
}
