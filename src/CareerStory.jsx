import { useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { chapters } from './chapters.js'
import { prefersStill } from './motion.js'
import './story.css'

const CHAPTER_TIME = 7000 // a chapter can set its own time

const stars = Array.from({ length: 90 }, (_, index) => ({
  x: (index * 61.8034) % 100,
  y: (index * 37.713 + (index % 7) * 5) % 100,
  size: 1 + (index % 4) * 0.6,
}))

const names = [
  ['Google Pay', 118, 150, 'merchant'], ['Paytm', 482, 176, 'merchant'], ['Amazon', 96, 238, 'merchant'], ['Apple', 498, 262, 'merchant'],
  ['Visa', 128, 326, 'network'], ['Mastercard', 474, 350, 'network'], ['Diners', 152, 414, 'network'],
]

// Docked on either side of the rocket, left and right.
const tcsGroups = [
  { side: 'left', title: 'Built with', x: 105, tags: ['Spring Boot', 'Spring MVC', 'JPA + MySQL', 'JUnit + Selenium'] },
  { side: 'right', title: 'Worked on', x: 499, tags: ['Microservices', 'eKYC portals', 'Reconciliation', 'Cron job'] },
]

const sigmoidGroups = [
  { side: 'left', title: 'Store', x: 105, tags: ['HDFS', 'HBase'] },
  { side: 'right', title: 'Process', x: 499, tags: ['MapReduce', 'Spark'] },
]

// x, body top, body height, wick top, wick height, rising
const candles = [
  [66, 382, 28, 374, 46, true], [108, 347, 35, 339, 53, true], [150, 330, 30, 320, 50, true], [192, 335, 20, 324, 40, false],
  [234, 300, 40, 291, 59, true], [276, 280, 31, 269, 50, true], [318, 284, 18, 274, 37, false], [360, 243, 46, 232, 65, true], [402, 218, 36, 206, 55, true],
]
// Two rows of equal chips under the chart: what I worked on, then how it was built.
const upstoxWork = ['Mutual funds', 'Pre-IPO', 'F&O ticker', 'Payments']
const upstoxStack = ['Quartz jobs', 'Redis caching', 'Node.js to Java']

function Pill({ x, y, children, kind = 'merchant', order = 0 }) {
  const width = children.length * 11.5 + 38
  return (
    <g className="story-pop" style={{ '--order': order }}>
      <rect x={x - width / 2} y={y - 20} width={width} height="40" rx="20" className={`story-pill story-pill-${kind}`} />
      <text x={x} y={y + 7} textAnchor="middle" className={`story-pill-text story-pill-text-${kind}`}>{children}</text>
    </g>
  )
}

function Dock({ groups, top = 300 }) {
  return groups.map(({ side, title, x, tags }) => (
    <g key={side} className={`story-dock story-dock-${side}`}>
      <text x={x} y={top - 38} textAnchor="middle" className="story-dock-title">{title}</text>
      {tags.map((tag, order) => {
        const y = top + order * 47
        return (
          <g key={tag} style={{ '--order': order }}>
            <path d={`M${side === 'left' ? x + 88 : x - 88} ${y}H300`} className="story-dock-line" />
            <g className="story-dock-tag"><rect x={x - 88} y={y - 18} width="176" height="36" rx="10" /><text x={x} y={y + 6} textAnchor="middle">{tag}</text></g>
          </g>
        )
      })}
    </g>
  ))
}

function ChipRow({ labels, y, tone, delay = 0 }) {
  const gap = 8
  const width = (540 - gap * (labels.length - 1)) / labels.length
  return labels.map((label, order) => {
    const x = 30 + order * (width + gap)
    return (
      <g key={label} className={`story-chip story-chip-${tone}`} style={{ '--order': order + delay }}>
        <rect x={x} y={y - 18} width={width} height="36" rx="10" /><text x={x + width / 2} y={y + 6} textAnchor="middle">{label}</text>
      </g>
    )
  })
}

function Rocket() {
  return (
    <g className="story-rocket"><g className="story-rocket-idle"><g transform="translate(-80 -165)">
      <g className="story-flame"><path d="M56 226C48 276 66 300 80 328C94 300 112 276 104 226Z" fill="url(#story-fire)" /><path d="M68 226C64 256 74 270 80 288C86 270 96 256 92 226Z" fill="#fff6dc" /></g>
      <g className="story-part story-fin-left"><path d="M46 146C18 166 12 194 16 226L48 206Z" fill="url(#story-red)" /></g>
      <g className="story-part story-fin-right"><path d="M114 146C142 166 148 194 144 226L112 206Z" fill="url(#story-red)" /></g>
      <g className="story-part story-engine"><path d="M56 206H104L110 230H50Z" fill="#3d1650" /></g>
      <g className="story-part story-hull"><path d="M44 92C42 134 44 176 52 210H108C116 176 118 134 116 92Z" fill="url(#story-hull)" /><path d="M48 176H112L109 196H51Z" fill="url(#story-red)" /></g>
      <g className="story-part story-porthole"><circle cx="80" cy="126" r="19" fill="#3d1650" /><circle cx="80" cy="126" r="13" fill="#8fd8e8" /><path d="M71 123a10 10 0 0 1 9-7" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" /></g>
      <g className="story-part story-nose"><path d="M44 92C48 52 64 22 80 6C96 22 112 52 116 92Z" fill="url(#story-red)" /></g>
    </g></g></g>
  )
}

function Figure({ figure, still, started }) {
  const ref = useRef(null)
  useEffect(() => {
    if (still || !started) return undefined
    const start = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      const progress = Math.min(1, Math.max(0, (now - start - 300) / 1500))
      ref.current.textContent = `${Math.round(figure.value * (1 - (1 - progress) ** 3))}${figure.suffix}`
      if (progress < 1) frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [figure, still, started])
  return (
    <p className="story-figure">
      <strong><span className="sr-only">{figure.value}{figure.suffix}</span><span ref={ref} aria-hidden="true">{still ? figure.value : 0}{figure.suffix}</span></strong>
      <span>{figure.label}</span>
    </p>
  )
}

export default function CareerStory({ ref }) {
  const [still] = useState(prefersStill)
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(!still)
  const [visible, setVisible] = useState(false)
  const [started, setStarted] = useState(still)
  const [run, setRun] = useState(0)
  const rootRef = useRef(null)
  const chapter = chapters[index]
  const last = index === chapters.length - 1
  const running = playing && visible

  const replay = useCallback(() => {
    setIndex(0)
    setRun((value) => value + 1)
    setPlaying(!still)
  }, [still])

  useImperativeHandle(ref, () => ({
    replay() {
      replay()
      rootRef.current.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' })
      rootRef.current.focus({ preventScroll: true })
    },
  }), [replay, still])

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting)
      if (entry.isIntersecting) setStarted(true)
    }, { threshold: 0.35 })
    observer.observe(rootRef.current)
    return () => observer.disconnect()
  }, [])

  // The progress bar drives the story, so pausing one pauses the other.
  function onBarEnd() {
    if (last) setPlaying(false)
    else setIndex(index + 1)
  }

  function go(next) {
    setPlaying(false)
    setIndex(Math.max(0, Math.min(chapters.length - 1, next)))
  }

  function onKeyDown(event) {
    if (event.key === 'ArrowRight') go(index + 1)
    else if (event.key === 'ArrowLeft') go(index - 1)
    else return
    event.preventDefault()
  }

  function togglePlay() {
    if (!playing && last) replay()
    else setPlaying(!playing)
  }

  const scene = (id) => ({ className: `story-scene story-${id}`, 'data-on': chapter.id === id })

  return (
    <section ref={rootRef} id="story" className="story" data-chapter={index} data-still={still} data-running={running} data-waiting={!started} aria-roledescription="carousel" aria-label="My career, chapter by chapter. Use the left and right arrow keys to change chapter." tabIndex={-1} onKeyDown={onKeyDown}>
      <div className="story-sky" aria-hidden="true" />
      <div className="story-stars" aria-hidden="true">{stars.map((star, order) => <i key={order} style={{ left: `${star.x}%`, top: `${star.y}%`, width: star.size, height: star.size }} />)}</div>

      <svg key={run} viewBox="0 0 600 600" className="story-stage" aria-hidden="true">
        <defs>
          <linearGradient id="story-hull" x1="0" x2="1"><stop offset="0" stopColor="#fff6ee" /><stop offset=".6" stopColor="#ffdccb" /><stop offset="1" stopColor="#d99bb8" /></linearGradient>
          <linearGradient id="story-red" x1="0" x2="1"><stop offset="0" stopColor="#ff8a5c" /><stop offset="1" stopColor="#e8387f" /></linearGradient>
          <linearGradient id="story-fire" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff3c4" /><stop offset=".4" stopColor="#ffab4a" /><stop offset="1" stopColor="#ff3f8e" stopOpacity="0" /></linearGradient>
          <linearGradient id="story-card-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ff9f6b" /><stop offset="1" stopColor="#e8387f" /></linearGradient>
          <linearGradient id="story-card-b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#8fd8e8" /><stop offset="1" stopColor="#7a5cf0" /></linearGradient>
          <linearGradient id="story-card-c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffd27a" /><stop offset="1" stopColor="#ff7ab4" /></linearGradient>
          <linearGradient id="story-lake" x1="0" x2="1"><stop offset="0" stopColor="#7a5cf0" /><stop offset=".5" stopColor="#2f7f9c" /><stop offset="1" stopColor="#7a5cf0" /></linearGradient>
          <radialGradient id="story-planet" cx="35%" cy="28%"><stop offset="0" stopColor="#ffc58a" /><stop offset=".5" stopColor="#e8487f" /><stop offset="1" stopColor="#5b1a78" /></radialGradient>
        </defs>

        <g className="story-ground">
          <rect x="-3000" y="512" width="6000" height="3000" fill="#150624" />
          <rect x="215" y="500" width="170" height="14" rx="4" fill="#3d1650" />
          <path transform="translate(-33 0)" d="M404 512V214H434V512M404 254L434 214M404 214L434 254M404 294L434 254M404 254L434 294M404 334L434 294M404 294L434 334M404 374L434 334M404 334L434 374M404 414L434 374M404 374L434 414M404 454L434 414M404 414L434 454M404 494L434 454M404 454L434 494" fill="none" stroke="#2c0f42" strokeWidth="4" />
        </g>

        <g {...scene('tcs')}>
          <Dock groups={tcsGroups} />
        </g>

        <g {...scene('sigmoid')}>
          <g className="story-lake">
            <ellipse cx="300" cy="560" rx="280" ry="34" fill="url(#story-lake)" />
            <path d="M92 548H508M60 562H214M386 562H540M112 577H214M386 577H488" className="story-ripple" />
            <text x="300" y="573" textAnchor="middle" className="story-lake-name">Data lake</text>
          </g>
          <Dock groups={sigmoidGroups} top={341} />
        </g>

        <g {...scene('upstox')}>
          <rect x="30" y="150" width="540" height="284" rx="18" className="story-screen" />
          <path d="M30 202H570M30 260H440M30 318H440M30 376H440M440 202V434" className="story-grid" />
          {['NSE', 'BSE'].map((name, order) => <g key={name} className="story-exchange"><rect x={48 + order * 72} y="161" width="62" height="30" rx="8" /><text x={79 + order * 72} y="182" textAnchor="middle">{name}</text></g>)}
          {candles.map(([x, top, height, wickTop, wick, up], order) => <g key={x} className="story-candle" data-up={up} style={{ '--order': order }}><rect x={x - 1.5} y={wickTop} width="3" height={wick} /><rect x={x - 12} y={top} width="24" height={height} rx="4" /></g>)}
          <path d="M66 398C120 376 190 352 234 322S390 262 446 168" pathLength="1" className="story-trend" />
          {[['+40%', 'volume', 276], ['−50%', 'latency', 364]].map(([value, label, y]) => <g key={label} className="story-reading"><text x="505" y={y} textAnchor="middle">{value}</text><text x="505" y={y + 26} textAnchor="middle">{label}</text></g>)}
          <ChipRow labels={upstoxWork} y={466} tone="light" />
          <ChipRow labels={upstoxStack} y={512} tone="dark" delay={4} />
        </g>

        <g {...scene('billdesk')}>
          <ellipse cx="300" cy="290" rx="272" ry="96" transform="rotate(-12 300 290)" className="story-ring" /><ellipse cx="300" cy="290" rx="292" ry="140" transform="rotate(10 300 290)" className="story-ring" />
          {names.map(([label, x, y, kind], order) => <Pill key={label} x={x} y={y} kind={kind} order={order * 2}>{label}</Pill>)}
        </g>

        <g {...scene('tata')}>
          <circle cx="500" cy="560" r="190" fill="url(#story-planet)" className="story-planet" />
          <g className="story-pop" style={{ '--order': 0 }}>
            <path d="M110 92Q200 20 290 92" className="story-pay-path" />
            {[110, 290].map((x) => <g key={x}><rect x={x - 34} y="100" width="68" height="120" rx="13" fill="#2b1148" stroke="#ffc9a3" strokeWidth="3.5" /><path d={`M${x - 9} 112H${x + 9}`} stroke="#ffc9a3" strokeWidth="3.5" strokeLinecap="round" /></g>)}
            <path d="M110 184V142M94 158L110 142L126 158" className="story-pay-mark" /><path d="M273 163L286 176L309 150" className="story-pay-mark story-pay-done" />
            <g className="story-coin"><circle cx="200" cy="56" r="21" fill="#ffd27a" stroke="#fff3c4" strokeWidth="2.5" /><text x="200" y="65" textAnchor="middle" className="story-rupee">₹</text></g>
            <text x="200" y="168" textAnchor="middle" className="story-label">UPI</text><text x="200" y="198" textAnchor="middle" className="story-label-note">Payments</text>
          </g>
          {[['HDFC', 'b', -5, 142, 338], ['SBI', 'a', 5, 386, 344]].map(([label, tone, turn, x, y], order) => (
            <g key={label} transform={`translate(${x} ${y}) rotate(${turn})`}><g className="story-bankcard" style={{ '--order': order + 1 }}>
              <rect x="-112" y="-70" width="224" height="140" rx="17" fill={`url(#story-card-${tone})`} stroke="#fff" strokeOpacity=".35" />
              <rect x="-92" y="-18" width="34" height="26" rx="6" fill="#fff3c4" opacity=".85" />
              <text x="-92" y="-34" className="story-card-name">{label}</text><text x="-92" y="48" className="story-card-note">Card payments</text>
            </g></g>
          ))}
          <g className="story-pop" style={{ '--order': 8 }}>
            <path d="M88 436C104 449 122 455 140 456V500C140 532 116 551 88 562C60 551 36 532 36 500V456C54 455 72 449 88 436Z" fill="url(#story-card-c)" stroke="#fff3c4" strokeWidth="3" />
            <path d="M88 530C68 515 60 505 60 494C60 484 67 478 75 478C81 478 86 481 88 486C90 481 95 478 101 478C109 478 116 484 116 494C116 505 108 515 88 530Z" fill="#fff6ee" className="story-heart" />
            <text x="160" y="498" className="story-label">Insurance</text><text x="160" y="526" className="story-label-note">ULIP journey</text>
          </g>
        </g>
        <Rocket />
      </svg>

      <div className="story-copy">
        <p className="story-owner">My career in five chapters</p>
        <div key={`${run}-${index}`} className="story-text" aria-live={running ? 'off' : 'polite'}>
          <p className="story-when">{chapter.company} · {chapter.years}</p>
          <h2>{chapter.title}</h2>
          {chapter.figure ? <Figure figure={chapter.figure} still={still} started={started} /> : <p className="story-headline">{chapter.headline}</p>}
          <p className="story-line">{chapter.text}</p>
        </div>
      </div>

      <div className="story-nav">
        <button type="button" className="story-play" onClick={togglePlay} aria-label={playing ? 'Pause the story' : last ? 'Replay the story' : 'Play the story'}>{playing ? '❚❚' : last ? '↻' : '▶'}</button>
        <ol>{chapters.map((item, order) => (
          <li key={item.id}><button type="button" onClick={() => go(order)} aria-current={order === index ? 'step' : undefined} aria-label={`Chapter ${order + 1}: ${item.company}`}>
            <span className="story-bar">{order < index || (order === index && !playing) ? <i data-full="true" /> : order === index ? <i key={`${run}-${index}`} style={{ animationDuration: `${chapter.time ?? CHAPTER_TIME}ms` }} onAnimationEnd={onBarEnd} /> : null}</span>
            <span className="story-name">{item.company}</span>
          </button></li>
        ))}</ol>
        <a href="#skills" className="story-skip">Skip <span aria-hidden="true">↓</span></a>
      </div>
    </section>
  )
}
