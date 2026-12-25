import { useEffect, useImperativeHandle, useLayoutEffect, useRef } from 'react'
import { prefersStill } from './LaunchIntro.jsx'
import './playground.css'

const NARROW = 768
const MAX_SPEED = 2200
const BOUNCE = 0.72
const DRAG = 1.1
const DRIFT = 16
const GAP = 12

const clamp = (value, low, high) => Math.max(low, Math.min(high, value))

// Short buzz where the browser supports it (Android, mostly). Silent elsewhere.
let lastBuzz = 0
function buzz(length) {
  const now = performance.now()
  if (now - lastBuzz < 70 || !navigator.vibrate) return
  lastBuzz = now
  navigator.vibrate(length)
}

export default function SkillPlayground({ items, ref }) {
  const areaRef = useRef(null)
  const chipRefs = useRef([])
  const world = useRef({ bodies: [], obstacles: [], held: null, frame: 0, visible: false, narrow: null })
  const api = useRef({})

  useImperativeHandle(ref, () => ({ shake: () => api.current.shake(), tidy: () => api.current.tidy() }), [])

  useLayoutEffect(() => {
    const state = world.current
    const area = areaRef.current
    const still = prefersStill()

    const paint = () => state.bodies.forEach((body) => {
      body.element.style.transform = `translate(${body.x - body.w / 2}px, ${body.y - body.h / 2}px) rotate(${body.angle}deg)`
      body.element.style.setProperty('--hit', body.hit.toFixed(2))
    })

    // Wide screens: a row above and a row below the content, as before.
    // Narrow screens: rows inside the open strip under the illustration.
    function setHomes() {
      const { top, bottom, width } = state
      if (state.narrow) {
        const rows = [[]]
        let used = 0
        state.bodies.forEach((body) => {
          if (used + body.w + GAP > width && rows.at(-1).length) { rows.push([]); used = 0 }
          rows.at(-1).push(body)
          used += body.w + GAP
        })
        rows.forEach((row, index) => {
          const free = width - row.reduce((sum, body) => sum + body.w, 0)
          let x = free / (row.length + 1)
          row.forEach((body) => {
            body.homeX = x + body.w / 2
            body.homeY = top + ((bottom - top) * (index + 0.5)) / rows.length
            x += body.w + free / (row.length + 1)
          })
        })
        return
      }
      const upper = Math.floor(state.bodies.length / 2)
      state.bodies.forEach((body, index) => {
        const isUpper = index < upper
        const place = isUpper ? (index + 0.5) / upper : (index - upper + 0.5) / (state.bodies.length - upper)
        const stagger = index % 2 ? 34 : 0
        body.homeX = clamp(place * width, body.w / 2, width - body.w / 2)
        body.homeY = isUpper ? top + 36 + stagger : bottom - 36 - stagger
      })
    }

    function measure() {
      const section = area.parentElement
      const narrow = window.innerWidth < NARROW
      const blocks = [...section.querySelectorAll('[data-obstacle]')].map((element) => ({
        left: element.offsetLeft - 8, right: element.offsetLeft + element.offsetWidth + 8, top: element.offsetTop - 8, bottom: element.offsetTop + element.offsetHeight + 8,
      }))
      state.width = area.clientWidth
      state.bottom = area.clientHeight
      state.top = narrow ? Math.max(...blocks.map((block) => block.bottom)) + 34 : 0
      state.obstacles = narrow ? [] : blocks
      state.bodies.forEach((body) => { body.w = body.element.offsetWidth; body.h = body.element.offsetHeight })
      const changed = narrow !== state.narrow
      state.narrow = narrow
      setHomes()
      state.bodies.forEach((body) => {
        if (changed) Object.assign(body, { x: body.homeX, y: body.homeY, vx: 0, vy: 0 })
        contain(body)
      })
      paint()
    }

    function contain(body) {
      let speed = 0
      const halfW = body.w / 2
      const halfH = body.h / 2
      if (body.x < halfW) { speed = Math.abs(body.vx); body.x = halfW; body.vx = Math.abs(body.vx) * BOUNCE }
      if (body.x > state.width - halfW) { speed = Math.abs(body.vx); body.x = state.width - halfW; body.vx = -Math.abs(body.vx) * BOUNCE }
      if (body.y < state.top + halfH) { speed = Math.max(speed, Math.abs(body.vy)); body.y = state.top + halfH; body.vy = Math.abs(body.vy) * BOUNCE }
      if (body.y > state.bottom - halfH) { speed = Math.max(speed, Math.abs(body.vy)); body.y = state.bottom - halfH; body.vy = -Math.abs(body.vy) * BOUNCE }
      return speed
    }

    // Text and illustration are solid, so loose chips never cover them.
    function avoid(body, block) {
      const left = block.left - body.w / 2
      const right = block.right + body.w / 2
      const top = block.top - body.h / 2
      const bottom = block.bottom + body.h / 2
      if (body.x <= left || body.x >= right || body.y <= top || body.y >= bottom) return 0
      const exits = [
        { depth: body.x - left, axis: 'x', to: left, sign: -1, open: left >= body.w / 2 },
        { depth: right - body.x, axis: 'x', to: right, sign: 1, open: right <= state.width - body.w / 2 },
        { depth: body.y - top, axis: 'y', to: top, sign: -1, open: top >= state.top + body.h / 2 },
        { depth: bottom - body.y, axis: 'y', to: bottom, sign: 1, open: bottom <= state.bottom - body.h / 2 },
      ].filter((exit) => exit.open).sort((a, b) => a.depth - b.depth)
      if (!exits.length) return 0
      const { axis, to, sign } = exits[0]
      const speed = Math.abs(body[`v${axis}`])
      body[axis] = to
      body[`v${axis}`] = sign * speed * BOUNCE
      return speed
    }

    // Chips are pill shaped: a flat middle with round ends.
    function collide(a, b) {
      const dx = b.x - a.x
      const dy = b.y - a.y
      const flat = (a.w - a.h + b.w - b.h) / 2
      const nearX = Math.sign(dx) * Math.max(0, Math.abs(dx) - flat)
      const distance = Math.hypot(nearX, dy)
      const reach = (a.h + b.h) / 2
      if (distance >= reach) return
      const nx = distance > 0.01 ? nearX / distance : 0
      const ny = distance > 0.01 ? dy / distance : (a.homeY > b.homeY ? -1 : 1)
      const weightA = a === state.held ? 0 : 1 / a.w
      const weightB = b === state.held ? 0 : 1 / b.w
      const total = weightA + weightB
      const push = (reach - distance) / total
      a.x -= nx * push * weightA; a.y -= ny * push * weightA
      b.x += nx * push * weightB; b.y += ny * push * weightB
      const closing = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny
      if (closing <= 0) return
      const impulse = ((1 + BOUNCE) * closing) / total
      a.vx -= impulse * weightA * nx; a.vy -= impulse * weightA * ny
      b.vx += impulse * weightB * nx; b.vy += impulse * weightB * ny
      a.spin -= closing * 0.12 * (nx || 0.4); b.spin += closing * 0.12 * (nx || 0.4)
      const livelier = Math.max(a.lively, b.lively)
      a.lively = b.lively = livelier
      impact(a, closing); impact(b, closing)
    }

    function impact(body, speed) {
      if (speed < 60) return
      body.hit = Math.max(body.hit, Math.min(1, speed / 500))
      // Only chips the visitor set in motion can buzz, not idle drifting.
      if (body.lively > 0 && speed > 110) buzz(Math.round(clamp(speed / 60, 6, 24)))
    }

    function step(dt, time) {
      state.bodies.forEach((body) => {
        body.hit = Math.max(0, body.hit - dt * 2.6)
        body.lively = Math.max(0, body.lively - dt)
        if (body === state.held) return
        body.vx += Math.cos(time * 0.45 + body.phase) * DRIFT * dt
        body.vy += Math.sin(time * 0.6 + body.phase * 1.7) * DRIFT * dt
        const slow = Math.exp(-DRAG * dt)
        body.vx = clamp(body.vx * slow, -MAX_SPEED, MAX_SPEED)
        body.vy = clamp(body.vy * slow, -MAX_SPEED, MAX_SPEED)
        body.x += body.vx * dt
        body.y += body.vy * dt
        // Tips over when hit, then rights itself so the label stays readable.
        body.spin += ((body.tilt - body.angle) * 60 - body.spin * 7) * dt
        body.angle = clamp(body.angle + body.spin * dt, -38, 38)
      })
      for (let i = 0; i < state.bodies.length; i += 1) for (let j = i + 1; j < state.bodies.length; j += 1) collide(state.bodies[i], state.bodies[j])
      state.bodies.forEach((body) => {
        if (body === state.held) return
        state.obstacles.forEach((block) => impact(body, avoid(body, block)))
        impact(body, contain(body))
      })
    }

    function run() {
      cancelAnimationFrame(state.frame)
      if (still || !state.visible) return
      let last = performance.now()
      const tick = (now) => {
        const dt = clamp((now - last) / 1000, 0, 0.032)
        last = now
        for (let i = 0; i < 3; i += 1) step(dt / 3, now / 1000)
        paint()
        state.frame = requestAnimationFrame(tick)
      }
      state.frame = requestAnimationFrame(tick)
    }

    // With reduced motion nothing glides: chips are placed, then nudged apart.
    function settle() {
      state.bodies.forEach((body) => { Object.assign(body, { vx: 0, vy: 0, lively: 0 }) })
      for (let i = 0; i < 60; i += 1) step(0, 0)
      state.bodies.forEach((body) => { Object.assign(body, { vx: 0, vy: 0, spin: 0, hit: 0, angle: body.tilt }) })
      paint()
    }

    state.bodies = items.map((item, index) => ({ element: chipRefs.current[index], x: 0, y: 0, vx: 0, vy: 0, w: 0, h: 0, homeX: 0, homeY: 0, tilt: item.tilt, angle: item.tilt, spin: 0, hit: 0, lively: 0, phase: index * 2.4 }))
    state.narrow = null
    measure()

    api.current = {
      still,
      paint,
      settle,
      shake() {
        state.bodies.forEach((body) => {
          const direction = Math.random() * Math.PI * 2
          const speed = 500 + Math.random() * 600
          if (still) { body.x += Math.cos(direction) * 60; body.y += Math.sin(direction) * 60 } else { body.vx = Math.cos(direction) * speed; body.vy = Math.sin(direction) * speed; body.lively = 2.5 }
        })
        if (still) settle()
        else buzz([12, 40, 18])
      },
      tidy() {
        state.bodies.forEach((body) => Object.assign(body, { x: body.homeX, y: body.homeY, vx: 0, vy: 0, spin: 0, lively: 0, angle: body.tilt }))
        paint()
        if (!still) state.bodies.forEach((body) => body.element.firstChild.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }], { duration: 350, easing: 'cubic-bezier(.2,1.4,.4,1)' }))
      },
    }

    const resize = new ResizeObserver(measure)
    resize.observe(area)
    state.bodies.forEach((body) => resize.observe(body.element))
    const visibility = new IntersectionObserver(([entry]) => { state.visible = entry.isIntersecting; run() })
    visibility.observe(area)
    return () => {
      resize.disconnect()
      visibility.disconnect()
      cancelAnimationFrame(state.frame)
    }
  }, [items])

  const drag = useRef(null)
  useEffect(() => () => { drag.current = null }, [])

  function grab(event, index) {
    if (event.button !== 0 || drag.current) return
    const state = world.current
    const body = state.bodies[index]
    const box = areaRef.current.getBoundingClientRect()
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { id: event.pointerId, dx: event.clientX - box.x - body.x, dy: event.clientY - box.y - body.y, samples: [] }
    state.held = body
    Object.assign(body, { vx: 0, vy: 0, lively: 3 })
    event.currentTarget.dataset.held = 'true'
    if (!api.current.still) buzz(12)
  }

  function pull(event) {
    const current = drag.current
    const state = world.current
    if (!current || current.id !== event.pointerId) return
    const body = state.held
    const box = areaRef.current.getBoundingClientRect()
    body.x = clamp(event.clientX - box.x - current.dx, body.w / 2, state.width - body.w / 2)
    body.y = clamp(event.clientY - box.y - current.dy, state.top + body.h / 2, state.bottom - body.h / 2)
    body.lively = 3
    current.samples = [...current.samples.filter((sample) => event.timeStamp - sample.t < 90), { x: body.x, y: body.y, t: event.timeStamp }]
    const first = current.samples[0]
    const elapsed = (event.timeStamp - first.t) / 1000
    if (elapsed > 0.008) {
      body.vx = clamp((body.x - first.x) / elapsed, -MAX_SPEED, MAX_SPEED)
      body.vy = clamp((body.y - first.y) / elapsed, -MAX_SPEED, MAX_SPEED)
    }
    api.current.paint()
  }

  function release(event) {
    const current = drag.current
    if (!current || current.id !== event.pointerId) return
    const state = world.current
    const last = current.samples.at(-1)
    // Held still before letting go: drop it instead of throwing it.
    if (!last || event.timeStamp - last.t > 90) Object.assign(state.held, { vx: 0, vy: 0 })
    state.held.spin += state.held.vx * 0.12
    delete event.currentTarget.dataset.held
    state.held = null
    drag.current = null
    if (api.current.still) api.current.settle()
  }

  function push(event, index) {
    const direction = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key]
    if (!direction) return
    event.preventDefault()
    const body = world.current.bodies[index]
    if (api.current.still) {
      body.x += direction[0] * 28
      body.y += direction[1] * 28
      api.current.settle()
      return
    }
    body.vx += direction[0] * 320
    body.vy += direction[1] * 320
    body.lively = 2
  }

  return (
    <div ref={areaRef} className="playground" role="group" aria-label="Skills you can throw around. Focus one and use the arrow keys to push it.">
      {items.map((item, index) => (
        <button
          key={item.label}
          ref={(element) => { chipRefs.current[index] = element }}
          type="button"
          className="skill-chip"
          onPointerDown={(event) => grab(event, index)}
          onPointerMove={pull}
          onPointerUp={release}
          onPointerCancel={release}
          onLostPointerCapture={release}
          onKeyDown={(event) => push(event, index)}
        >
          <span><i aria-hidden="true">{item.icon}</i>{item.label}</span>
        </button>
      ))}
    </div>
  )
}
