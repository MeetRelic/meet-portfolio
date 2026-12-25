import { useCallback, useEffect, useRef, useState } from 'react'
import './launch.css'

const DURATION = 8400
const LEAVE = 800
const COUNT_START = 3000
const COUNT_LENGTH = 3000
const TARGET = 100

// Every name and figure here comes from the BillDesk section of the resume.
const names = [
  { text: 'Google Pay', kind: 'merchant', side: 'left', y: 34 },
  { text: 'Paytm', kind: 'merchant', side: 'right', y: 38 },
  { text: 'Amazon', kind: 'merchant', side: 'left', y: 46 },
  { text: 'Apple', kind: 'merchant', side: 'right', y: 50 },
  { text: 'Visa', kind: 'network', side: 'left', y: 58 },
  { text: 'Mastercard', kind: 'network', side: 'right', y: 62 },
  { text: 'Diners', kind: 'network', side: 'left', y: 70 },
]
const captions = [
  { text: 'Building payment services', from: 0.1, to: 2.4 },
  { text: 'Launching nationwide', from: 2.6, to: 3.6 },
  { text: 'Supporting major merchants', from: 3.6, to: 5.1 },
  { text: 'Onboarding card networks', from: 5.2 },
]

const stars = Array.from({ length: 110 }, (_, index) => ({
  x: (index * 61.8034) % 100,
  y: (index * 37.713 + (index % 7) * 5) % 100,
  size: 1 + (index % 4) * 0.6,
  delay: 2.8 + (index % 37) * 0.085,
}))

export const prefersStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default function LaunchIntro({ onDone }) {
  const [still] = useState(prefersStill)
  const [leaving, setLeaving] = useState(false)
  const countRef = useRef(null)
  const skipRef = useRef(null)

  const leave = useCallback(() => setLeaving(true), [])

  useEffect(() => {
    const returnTo = document.activeElement
    skipRef.current.focus({ preventScroll: true })
    return () => returnTo?.focus?.({ preventScroll: true })
  }, [])

  useEffect(() => {
    if (still) return undefined
    const end = setTimeout(leave, DURATION)
    const start = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      const progress = Math.min(1, Math.max(0, (now - start - COUNT_START) / COUNT_LENGTH))
      const eased = progress ** 2 * (3 - 2 * progress)
      if (countRef.current) countRef.current.textContent = progress === 1 ? `${TARGET}M+` : `${Math.floor(eased * TARGET)}M`
      if (progress < 1) frame = requestAnimationFrame(tick)
    })
    return () => {
      clearTimeout(end)
      cancelAnimationFrame(frame)
    }
  }, [leave, still])

  useEffect(() => {
    if (!leaving) return undefined
    const done = setTimeout(onDone, still ? 0 : LEAVE)
    return () => clearTimeout(done)
  }, [leaving, onDone, still])

  function onKeyDown(event) {
    if (event.key === 'Escape') leave()
    // The skip button is the only control, so keep focus on it.
    if (event.key === 'Tab') event.preventDefault()
  }

  return (
    <div className="launch" role="dialog" aria-modal="true" aria-label="Intro" data-still={still} data-leaving={leaving} onKeyDown={onKeyDown}>
      <p className="sr-only">At BillDesk, I led modernization of services supporting merchants including Google Pay and Paytm, serving a customer ecosystem of over 100 million. I also delivered nationwide card-payment integrations for merchants including Amazon and Apple, onboarding Visa, Mastercard and Diners.</p>
      <div aria-hidden="true">
        <div className="launch-sky">
          <div className="launch-ground"><div className="launch-tower" /><div className="launch-pad" /></div>
        </div>
        {stars.map((star, index) => <i key={index} className="launch-star" style={{ left: `${star.x}%`, top: `${star.y}%`, width: star.size, height: star.size, animationDelay: `${star.delay}s` }} />)}
        <div className="launch-streaks">{[12, 27, 41, 63, 78, 90].map((x, index) => <i key={x} style={{ left: `${x}%`, animationDelay: `${2.9 + index * 0.17}s` }} />)}</div>

        <div className="launch-copy">
          <p className="launch-eyebrow">Meet Gandhi at BillDesk</p>
          <p className="launch-count" ref={countRef}>{still ? '100M+' : '0M'}</p>
          <p className="launch-count-label">customer ecosystem served</p>
        </div>

        <div className="launch-ring launch-ring-1" /><div className="launch-ring launch-ring-2" />
        <div className="launch-smoke">{[-150, -105, -62, -22, 20, 60, 104, 148].map((x, index) => <i key={x} style={{ '--x': `${x}px`, animationDelay: `${2.1 + (index % 3) * 0.12}s` }} />)}</div>

        <div className="launch-rocket"><div className="launch-shake">
          <svg viewBox="0 0 160 330">
            <defs>
              <linearGradient id="launch-hull" x1="0" x2="1"><stop offset="0" stopColor="#fff6ee" /><stop offset=".6" stopColor="#ffdccb" /><stop offset="1" stopColor="#d99bb8" /></linearGradient>
              <linearGradient id="launch-red" x1="0" x2="1"><stop offset="0" stopColor="#ff8a5c" /><stop offset="1" stopColor="#e8387f" /></linearGradient>
              <linearGradient id="launch-fire" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff3c4" /><stop offset=".4" stopColor="#ffab4a" /><stop offset="1" stopColor="#ff3f8e" stopOpacity="0" /></linearGradient>
            </defs>
            <g className="launch-flame"><path d="M56 226C48 276 66 300 80 328C94 300 112 276 104 226Z" fill="url(#launch-fire)" /><path d="M68 226C64 256 74 270 80 288C86 270 96 256 92 226Z" fill="#fff6dc" /></g>
            <g className="launch-part launch-fin-left"><path d="M46 146C18 166 12 194 16 226L48 206Z" fill="url(#launch-red)" /></g>
            <g className="launch-part launch-fin-right"><path d="M114 146C142 166 148 194 144 226L112 206Z" fill="url(#launch-red)" /></g>
            <g className="launch-part launch-engine"><path d="M56 206H104L110 230H50Z" fill="#3d1650" /></g>
            <g className="launch-part launch-body"><path d="M44 92C42 134 44 176 52 210H108C116 176 118 134 116 92Z" fill="url(#launch-hull)" /><path d="M48 176H112L109 196H51Z" fill="url(#launch-red)" /></g>
            <g className="launch-part launch-window"><circle cx="80" cy="126" r="19" fill="#3d1650" /><circle cx="80" cy="126" r="13" fill="#8fd8e8" /><path d="M71 123a10 10 0 0 1 9-7" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" /></g>
            <g className="launch-part launch-nose"><path d="M44 92C48 52 64 22 80 6C96 22 112 52 116 92Z" fill="url(#launch-red)" /></g>
          </svg>
        </div></div>

        {names.map((name, index) => <span key={name.text} className={`launch-name launch-${name.kind} launch-${name.side}`} style={{ top: `${name.y}%`, animationDelay: `${name.kind === 'merchant' ? 3.6 + index * 0.32 : 5.2 + (index - 4) * 0.32}s` }}>{name.text}</span>)}
        {[3, 2, 1].map((digit, index) => <span key={digit} className="launch-digit" style={{ animationDelay: `${1.25 + index * 0.4}s` }}>{digit}</span>)}
        <div className="launch-captions">{captions.map((caption) => <p key={caption.text} style={{ animationDelay: `${caption.from}s`, animationDuration: caption.to ? `${caption.to - caption.from}s` : '.5s' }} data-last={!caption.to}>{caption.text}</p>)}</div>
      </div>
      <button ref={skipRef} type="button" className="launch-skip" onClick={leave}>{still ? 'Close' : 'Skip intro'}</button>
    </div>
  )
}
