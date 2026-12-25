import { useCallback, useEffect, useRef, useState } from 'react'
import DetailPanel from './DetailPanel.jsx'

const DRAG_THRESHOLD = 6
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const wrap = (value, count) => ((value % count) + count) % count

export default function ProjectDisc({ projects, ready = true }) {
  const count = projects.length
  const step = 360 / count
  const [active, setActive] = useState(0)
  const stageRef = useRef(null)
  const wheelRef = useRef(null)
  const cardRefs = useRef([])
  const [opened, setOpened] = useState(null)
  const openTimer = useRef(0)
  const motion = useRef({ angle: 0, velocity: 0, target: 0, frame: 0 })
  const drag = useRef(null)

  // Written straight to the DOM so a spin doesn't re-render React every frame.
  const paint = useCallback((angle) => {
    motion.current.angle = angle
    wheelRef.current.style.transform = `rotate(${angle}deg)`
    cardRefs.current.forEach((card, index) => {
      const offset = wrap(index * step + angle + 180, 360) - 180
      const closeness = 1 - Math.min(1, Math.abs(offset) / step)
      card.style.setProperty('--scale', 0.8 + closeness * 0.2)
      card.style.setProperty('--fade', 0.55 + closeness * 0.45)
    })
    setActive(wrap(Math.round(-angle / step), count))
  }, [count, step])

  const spinTo = useCallback((target) => {
    const state = motion.current
    cancelAnimationFrame(state.frame)
    state.target = target
    if (reducedMotion()) {
      state.velocity = 0
      paint(target)
      return
    }
    let last = performance.now()
    const tick = (now) => {
      const dt = Math.min(0.032, Math.max(0, (now - last) / 1000))
      last = now
      state.velocity += ((state.target - state.angle) * 90 - state.velocity * 15) * dt
      const next = state.angle + state.velocity * dt
      if (Math.abs(state.target - next) < 0.05 && Math.abs(state.velocity) < 0.5) {
        state.velocity = 0
        paint(state.target)
        return
      }
      paint(next)
      state.frame = requestAnimationFrame(tick)
    }
    state.frame = requestAnimationFrame(tick)
  }, [paint])

  const move = (direction) => spinTo(Math.round(motion.current.target / step) * step - direction * step)

  const bringToFront = (index) => {
    const offset = wrap(index * step + motion.current.target + 180, 360) - 180
    spinTo(motion.current.target - offset)
  }

  // Spin the disc into place the first time it scrolls into view after the intro.
  useEffect(() => {
    paint(0)
    const state = motion.current
    if (reducedMotion()) return undefined
    paint(step * 2)
    if (!ready) return undefined
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      if (!drag.current) spinTo(state.target)
    }, { threshold: 0.25 })
    observer.observe(stageRef.current)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(state.frame)
    }
  }, [paint, ready, spinTo, step])

  // The front card's resting spot, which the panel opens from and closes to.
  const getOrigin = useCallback(() => {
    const stage = stageRef.current.getBoundingClientRect()
    const { offsetWidth: width, offsetHeight: height } = cardRefs.current[0]
    return { x: stage.x + (stage.width - width) / 2, y: stage.y, width, height }
  }, [])

  // A side card swings to the front first, then opens.
  function openCard(index) {
    clearTimeout(openTimer.current)
    const isFront = index === active
    bringToFront(index)
    if (isFront || reducedMotion()) setOpened(index)
    else openTimer.current = setTimeout(() => setOpened(index), 420)
  }

  useEffect(() => () => clearTimeout(openTimer.current), [])

  function onPointerDown(event) {
    if (event.button !== 0 || !event.isPrimary || event.target.closest('a, [data-control]')) return
    clearTimeout(openTimer.current)
    const radius = parseFloat(getComputedStyle(stageRef.current).getPropertyValue('--radius'))
    drag.current = { x: event.clientX, angle: motion.current.angle, radius, moved: false, lastX: event.clientX, lastTime: event.timeStamp, speed: 0 }
  }

  function onPointerMove(event) {
    const current = drag.current
    if (!current) return
    if (event.buttons === 0) { endDrag(); return }
    const distance = event.clientX - current.x
    if (!current.moved) {
      if (Math.abs(distance) < DRAG_THRESHOLD) return
      current.moved = true
      cancelAnimationFrame(motion.current.frame)
      current.angle = motion.current.angle
      current.x = event.clientX
      stageRef.current.setPointerCapture(event.pointerId)
      stageRef.current.dataset.dragging = 'true'
      return
    }
    const degrees = 180 / Math.PI / current.radius
    const elapsed = event.timeStamp - current.lastTime
    if (elapsed > 0) current.speed = ((event.clientX - current.lastX) * degrees * 1000) / elapsed
    current.lastX = event.clientX
    current.lastTime = event.timeStamp
    paint(current.angle + distance * degrees)
  }

  function endDrag(event) {
    const current = drag.current
    drag.current = null
    if (!current?.moved) return
    delete stageRef.current.dataset.dragging
    const held = event && event.timeStamp - current.lastTime > 80
    const speed = held ? 0 : Math.max(-400, Math.min(400, current.speed))
    motion.current.velocity = speed
    // A short flick is enough to reach the next card.
    spinTo(Math.round((motion.current.angle + speed * 0.2) / step) * step)
  }

  function onKeyDown(event) {
    if (event.key === 'ArrowRight') move(1)
    else if (event.key === 'ArrowLeft') move(-1)
    else return
    clearTimeout(openTimer.current)
    event.preventDefault()
  }

  return (
    <>
    <div
      ref={stageRef}
      className="disc-stage"
      role="group"
      aria-roledescription="carousel"
      aria-label="Experience. Use the left and right arrow keys to turn the disc."
      tabIndex={0}
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      <div className="disc-window"><div ref={wheelRef} className="disc-wheel">
        <div className="disc-face" aria-hidden="true" />
        {projects.map((project, index) => (
          <button
            key={project.company}
            ref={(element) => { cardRefs.current[index] = element }}
            type="button"
            tabIndex={index === active ? 0 : -1}
            aria-haspopup="dialog"
            aria-label={`Open ${project.company}, ${project.role}`}
            onClick={() => openCard(index)}
            className="disc-card"
            style={{ '--turn': `${index * step}deg`, '--tone': project.tone }}
          >
            {project.image && <img src={project.image} alt="" draggable="false" className="absolute inset-0 size-full object-cover" />}
            <span className="relative flex items-center justify-between text-[11px] font-semibold"><span>{project.dates}</span>{(project.stat || project.image) && <span aria-hidden="true" className="grid size-9 place-items-center rounded-full bg-white/70 text-base">{project.icon}</span>}</span>
            {!project.image && project.stat && <span className="relative"><span className="block font-display text-5xl font-medium tracking-[-.08em] md:text-6xl">{project.stat.value}</span><span className="mt-1 block text-[11px] leading-4 text-black/65">{project.stat.label}</span></span>}
            {!project.image && !project.stat && <span aria-hidden="true" className="relative text-6xl md:text-7xl">{project.icon}</span>}
            <span className="relative"><span className="block font-display text-xl font-medium leading-tight tracking-[-.04em] md:text-2xl">{project.company}</span><span className="mt-1 block text-[11px] leading-4 text-black/65">{project.role}</span></span>
          </button>
        ))}
      </div></div>

      <div className="disc-controls" data-control>
        <button type="button" aria-label="Previous card" onClick={() => move(-1)} className="disc-button">←</button>
        <span className="sr-only" aria-live="polite">{`${projects[active].role}, ${projects[active].company}`}</span>
        <span className="min-w-14 text-center text-xs tabular-nums text-[var(--muted)]">{String(active + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}</span>
        <button type="button" aria-label="Next card" onClick={() => move(1)} className="disc-button">→</button>
      </div>

      <div className="disc-details">
        {projects.map((project, index) => (
          <div key={project.company} className="disc-detail" data-active={index === active} aria-hidden={index !== active}>
            <p className="font-display text-2xl font-medium tracking-[-.04em] sm:text-3xl">{project.role}</p>
            <p className="mt-1 text-sm text-[var(--muted)]">{project.context}</p>
          </div>
        ))}
      </div>
      <button type="button" data-control aria-haspopup="dialog" onClick={() => openCard(active)} className="disc-open">Open details <span aria-hidden="true">↗</span></button>
    </div>
    {opened !== null && <DetailPanel project={projects[opened]} getOrigin={getOrigin} onClose={() => setOpened(null)} />}
    </>
  )
}
