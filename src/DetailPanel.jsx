import { useLayoutEffect, useRef } from 'react'

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Where the panel starts and ends: the front card's spot, turned edge-on.
function cardPose(panel, origin) {
  const box = panel.getBoundingClientRect()
  const x = origin.x + origin.width / 2 - (box.x + box.width / 2)
  const y = origin.y + origin.height / 2 - (box.y + box.height / 2)
  return `perspective(1600px) translate(${x}px, ${y}px) scale(${origin.width / box.width}) rotateY(-88deg)`
}

export default function DetailPanel({ project, getOrigin, onClose }) {
  const panelRef = useRef(null)
  const closing = useRef(false)

  useLayoutEffect(() => {
    const panel = panelRef.current
    closing.current = false
    panel.showModal()
    panel.scrollTop = 0
    panel.querySelectorAll('.disc-tool').forEach((tool) => {
      tool.style.setProperty('--from-x', `${panel.clientWidth / 2 - tool.offsetLeft - tool.offsetWidth / 2}px`)
      tool.style.setProperty('--from-y', `${-tool.offsetHeight * 3}px`)
    })
    if (!reducedMotion()) {
      panel.animate(
        [{ transform: cardPose(panel, getOrigin()), opacity: 0.4 }, { opacity: 1, offset: 0.35 }, { transform: 'perspective(1600px)', opacity: 1 }],
        { duration: 620, easing: 'cubic-bezier(.2,.9,.25,1)' },
      )
    }
    return () => panel.close()
  }, [getOrigin])

  async function close() {
    if (closing.current) return
    closing.current = true
    const panel = panelRef.current
    if (!reducedMotion()) {
      panel.dataset.closing = 'true'
      await panel.animate(
        [{ transform: 'perspective(1600px)', opacity: 1 }, { transform: cardPose(panel, getOrigin()), opacity: 0.4 }],
        { duration: 300, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' },
      ).finished.catch(() => {})
    }
    panel.close()
  }

  return (
    <dialog
      ref={panelRef}
      className="detail-panel"
      aria-labelledby="detail-title"
      onCancel={(event) => { event.preventDefault(); close() }}
      onClose={onClose}
      onClick={(event) => { if (event.target === event.currentTarget) close() }}
    >
      <div className="min-h-full">
        <button type="button" onClick={close} aria-label="Close details" className="detail-close">✕</button>
        <header className="detail-header" style={{ background: project.tone }}>
          <p className="pr-14 text-xs font-semibold uppercase tracking-[.14em]">{project.dates}</p>
          <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
            <div>
              <h2 id="detail-title" className="font-display text-4xl font-medium leading-none tracking-[-.06em] sm:text-6xl">{project.company}</h2>
              <p className="mt-3 text-base font-medium">{project.role}</p>
              <p className="mt-1 text-sm text-black/65">{project.context}</p>
            </div>
            {project.stat
              ? <p className="max-w-44"><span className="block font-display text-4xl font-medium tracking-[-.07em] sm:text-5xl">{project.stat.value}</span><span className="text-xs text-black/65">{project.stat.label}</span></p>
              : <span aria-hidden="true" className="text-6xl">{project.icon}</span>}
          </div>
        </header>
        <div className="p-6 sm:p-9">
          <h3 className="text-xs font-semibold uppercase tracking-[.14em] text-[var(--accent)]">Tools and skills</h3>
          <ul className="mt-4 flex flex-wrap gap-2">{project.tools.map((tool, order) => <li key={tool} className="disc-tool" style={{ '--order': order }}><span>{tool}</span></li>)}</ul>
          <h3 className="mt-8 text-xs font-semibold uppercase tracking-[.14em] text-[var(--accent)]">What I did</h3>
          <ul className="disc-points">{project.points.map((point, order) => <li key={point} style={{ '--order': order }}>{point}</li>)}</ul>
          {project.link && <a href={project.link} target="_blank" rel="noreferrer" className="mt-7 inline-block text-sm font-medium underline decoration-[var(--accent)] underline-offset-4 transition hover:text-[var(--accent)]">See my GitHub ↗</a>}
        </div>
      </div>
    </dialog>
  )
}
