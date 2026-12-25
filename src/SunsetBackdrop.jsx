import { useEffect, useRef } from 'react'

// Small repeatable random, so the skyline is the same on every visit.
function seeded(seed) {
  let value = seed
  return () => {
    value = (value * 16807) % 2147483647
    return value / 2147483647
  }
}

function buildSkyline(seed, minHeight, maxHeight) {
  const random = seeded(seed)
  const buildings = []
  const windows = []
  for (let x = -10; x < 1600;) {
    const width = 38 + random() * 62
    // Taller towards the middle, like a downtown seen across the bay.
    const centre = 1 - Math.abs(x + width / 2 - 800) / 800
    const height = minHeight + (maxHeight - minHeight) * (0.25 + 0.75 * centre) * (0.45 + random() * 0.55)
    const top = 300 - height
    buildings.push(`M${x} 300V${top}h${width}V300Z`)
    if (random() > 0.65) buildings.push(`M${x + width / 2 - 1.5} ${top}v-${14 + random() * 22}h3V${top}Z`)
    for (let wx = x + 8; wx < x + width - 9; wx += 11) {
      for (let wy = top + 10; wy < 290; wy += 14) if (random() > 0.7) windows.push(`M${wx} ${wy}h4v6h-4Z`)
    }
    x += width + (random() > 0.75 ? 10 : 0)
  }
  return { buildings: buildings.join(''), windows: windows.join('') }
}

// One palm frond: a curved spine with leaflets hanging from it.
function buildFrond(endX, endY, lift) {
  const controlX = endX * 0.45
  const controlY = Math.min(0, endY) - lift
  const point = (t) => [2 * (1 - t) * t * controlX + t * t * endX, 2 * (1 - t) * t * controlY + t * t * endY]
  const side = Math.sign(endX) || 1
  let path = `M0 0Q${controlX} ${controlY} ${endX} ${endY}`
  for (let t = 0.12; t < 1; t += 0.045) {
    const [x, y] = point(t)
    const length = 34 * Math.sin(Math.PI * Math.min(1, t * 0.85 + 0.12)) + 6
    path += `M${x.toFixed(1)} ${y.toFixed(1)}l${(side * length * 0.42).toFixed(1)} ${length.toFixed(1)}`
    path += `M${x.toFixed(1)} ${y.toFixed(1)}l${(side * length * 0.8).toFixed(1)} ${(-length * 0.12).toFixed(1)}`
  }
  return path
}

const farSkyline = buildSkyline(11, 40, 190)
const nearSkyline = buildSkyline(47, 24, 120)
const crown = [[-128, 34, 62], [-112, -26, 58], [-62, -78, 40], [8, -96, 20], [72, -72, 42], [118, -18, 60], [126, 44, 62], [-84, 82, 46], [82, 88, 46]]
  .map((frond) => buildFrond(...frond)).join('')

function Palm({ className }) {
  return (
    <svg viewBox="0 0 300 640" className={`sunset-palm ${className}`}>
      <path d="M150 128C160 270 128 430 96 640h34C156 440 182 280 160 128Z" fill="currentColor" />
      <g transform="translate(155 130)">
        <g className="sunset-crown">
          <path d={crown} fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="-8" cy="8" r="9" fill="currentColor" /><circle cx="9" cy="10" r="9" fill="currentColor" />
        </g>
      </g>
    </svg>
  )
}

export default function SunsetBackdrop() {
  const ref = useRef(null)

  // Scrolling takes the sky from sunset to dusk.
  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      ref.current.style.setProperty('--dusk', Math.min(1, window.scrollY / (window.innerHeight * 0.75)).toFixed(3))
    }
    const request = () => { frame ||= requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
    }
  }, [])

  return (
    <div ref={ref} className="sunset" aria-hidden="true">
      <div className="sunset-sun" />
      <div className="sunset-cloud sunset-cloud-1" /><div className="sunset-cloud sunset-cloud-2" /><div className="sunset-cloud sunset-cloud-3" />
      <div className="sunset-dusk" />
      <svg viewBox="0 0 1600 300" preserveAspectRatio="xMidYMax slice" className="sunset-city">
        <path d={farSkyline.buildings} className="sunset-far" />
        <path d={nearSkyline.buildings} className="sunset-near" />
        <path d={nearSkyline.windows} className="sunset-windows" />
      </svg>
      <Palm className="sunset-palm-left" /><Palm className="sunset-palm-left-small" /><Palm className="sunset-palm-right" />
      <div className="sunset-grain" />
    </div>
  )
}
