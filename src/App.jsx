import { useEffect, useRef, useState } from 'react'
import CareerStory from './CareerStory.jsx'
import ProjectDisc from './ProjectDisc.jsx'
import DeveloperScene from './DeveloperScene.jsx'
import SkillPlayground from './SkillPlayground.jsx'
import SunsetBackdrop from './SunsetBackdrop.jsx'
import resume from './Meet-Gandhi-Resume.pdf'
import { createSoundtrack } from './soundtrack.js'
import { projects } from './projects.js'

const skills = ['Java', 'Spring Boot', 'Kafka', 'MongoDB', 'Kubernetes', 'Azure', 'Spring AI', 'MCP']

const profiles = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/meet-gandhi-2418b2180/' },
  { label: 'GitHub', href: 'https://github.com/MeetRelic' },
  { label: 'LeetCode', href: 'https://leetcode.com/u/meetngandhi/' },
]

const playItems = [
  { icon: '🏦', label: 'Banking', tilt: -7 },
  { icon: '↗', label: 'Finance', tilt: 5 },
  { icon: '📦', label: 'Shipping', tilt: 6 },
  { icon: '🚀', label: 'Delivery', tilt: -4 },
  { icon: '∞', label: 'CI / CD', tilt: 4 },
  { icon: '☕', label: 'Java', tilt: -5 },
  { icon: '🐍', label: 'Python', tilt: 7 },
  { icon: '◈', label: 'Databricks', tilt: -6 },
  { icon: '🍃', label: 'MongoDB', tilt: 5 },
  { icon: '▰', label: 'Redis', tilt: -5 },
  { icon: '◉', label: 'Kafka', tilt: 4 },
]

function App() {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('portfolio-theme')
    if (saved === 'light' || saved === 'dark') return saved
    return 'dark'
  })

  const playground = useRef(null)

  const story = useRef(null)
  const soundtrack = useRef(null)
  const [music, setMusic] = useState(false)

  function toggleMusic() {
    soundtrack.current ??= createSoundtrack()
    if (music) soundtrack.current.stop()
    else soundtrack.current.start().catch(() => setMusic(false))
    setMusic(!music)
  }

  useEffect(() => () => soundtrack.current?.stop(), [])

  function toggleTheme() {
    const nextTheme = theme === 'light' ? 'dark' : 'light'
    localStorage.setItem('portfolio-theme', nextTheme)
    setTheme(nextTheme)
  }

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      })
    }, { threshold: 0.12 })
    document.querySelectorAll('.reveal').forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [])

  return (
    <div className="portfolio min-h-screen overflow-hidden bg-[var(--page)] text-[var(--ink)] transition-colors duration-500" data-theme={theme}>
      <SunsetBackdrop />
      <header className="mx-auto flex w-[calc(100%-2.5rem)] max-w-[1160px] items-center justify-between border-b border-[var(--line)] py-2">
        <a href="#top" className="site-name">Meet</a>
        <div className="flex items-center gap-3 sm:gap-4">
          <nav aria-label="Main navigation" className="flex items-center gap-4 text-xs text-[var(--muted)] sm:gap-6">
            <a className="transition hover:text-[var(--accent)]" href="#work">Work</a>
            <a className="transition hover:text-[var(--accent)]" href="#about">About</a>
            <a className="transition hover:text-[var(--accent)]" href="#contact">Contact</a>
          </nav>
          <button type="button" onClick={toggleMusic} aria-pressed={music} aria-label="Music" title={music ? 'Turn music off' : 'Turn music on: Space City by MintoDog'} className="music-button"><span className="music-bars" aria-hidden="true"><i /><i /><i /></span><b>{music ? 'Music on' : 'Music off'}</b></button>
          <button type="button" onClick={toggleTheme} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`} aria-pressed={theme === 'dark'} title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`} className="theme-toggle group relative grid size-9 shrink-0 place-items-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-base transition hover:-translate-y-0.5 hover:border-[var(--accent)]">
            <span key={theme} className="theme-spark" aria-hidden="true">{theme === 'light' ? '🌙' : '☀️'}</span>
          </button>
        </div>
      </header>

      <main id="top">
        <section id="work" className="overflow-clip pb-16 pt-8 md:pb-20 md:pt-10">
          <div className="mx-auto w-[calc(100%-2.5rem)] max-w-[1160px]">
            <div className="reveal mb-7 flex flex-wrap items-end justify-between gap-4 md:mb-8"><div><h1 className="mb-3 text-xs font-semibold uppercase tracking-[.2em] text-[var(--accent)]">Meet Gandhi · Lead software engineer</h1><h2 className="font-display text-4xl font-medium tracking-[-.06em] sm:text-5xl">My experience<span className="text-[var(--accent)]">.</span></h2></div><p className="max-w-xs text-sm leading-6 text-[var(--muted)]">Every role, internship and personal project so far. Turn the disc by swiping, dragging or using the arrow keys, then tap a card to open it.</p></div>
            <ProjectDisc projects={projects} />
          </div>
        </section>

        <CareerStory ref={story} />

        <section id="skills" className="relative mx-auto grid w-[calc(100%-2.5rem)] max-w-[1160px] items-center gap-12 playground-section md:grid-cols-2">
          <SkillPlayground items={playItems} ref={playground} />
          <div data-obstacle className="reveal relative z-10">
            <p className="max-w-lg text-lg leading-8 text-[var(--muted)] sm:text-xl sm:leading-9">I’m Meet Gandhi, a lead software engineer with 7+ years of experience building scalable fintech, payment and trading platforms. I bring ideas to life with clarity, craft, and a bit of curiosity.</p>
            <div className="playground-actions">
              <button type="button" onClick={() => story.current.replay()} className="launch-button neon-fill"><span aria-hidden="true">🚀</span> Replay my story</button>
              <a href="#contact" className="inline-block rounded-full border border-[var(--line)] px-6 py-3 text-sm font-medium transition hover:-translate-y-0.5 hover:border-[var(--accent)]">Let’s talk</a>
              <a href={resume} download="Meet-Gandhi-Resume.pdf" className="resume-link">Download resume <span aria-hidden="true">↓</span></a>
            </div>
          </div>
          <div data-obstacle className="relative z-10 mx-auto aspect-[4/5] w-full max-w-[400px] rotate-2 rounded-[45%_45%_8px_8px] neon-frame p-4 transition-transform duration-500 hover:rotate-0 md:justify-self-end">
            <DeveloperScene className="size-full rounded-[45%_45%_4px_4px]" />
            <span aria-hidden="true" className="absolute -right-5 top-12 grid size-16 place-items-center rounded-full neon-fill font-display text-2xl">✳</span>
          </div>
          <p data-obstacle className="playground-hint">Grab a skill and throw it. <button type="button" onClick={() => playground.current.shake()}>Shake them up</button> or <button type="button" onClick={() => playground.current.tidy()}>tidy them</button>.</p>
        </section>

        <section id="about" className="mx-auto grid w-[calc(100%-2.5rem)] max-w-[1160px] gap-8 py-20 md:grid-cols-[.8fr_1.2fr] md:gap-20 md:py-28">
          <div className="reveal"><p className="mb-3 text-xs font-semibold uppercase tracking-[.2em] text-[var(--accent)]">A little about me</p><h2 className="font-display text-4xl font-medium leading-tight tracking-[-.06em] sm:text-5xl">Curious by nature.<br/>Thoughtful by design.</h2></div>
          <div className="reveal"><p className="max-w-2xl text-lg leading-8 text-[var(--muted)]">I like turning complex ideas into clear, useful experiences. My work moves between payment architecture, distributed systems and AI-powered automation, guided by care for the details and the people on the other side of the screen.</p><div className="mt-8 flex flex-wrap gap-2">{skills.map((skill) => <span key={skill} className="rounded-full border border-[var(--line)] px-4 py-2 text-xs text-[var(--muted)]">{skill}</span>)}</div></div>
        </section>

        <section id="contact" className="contact-panel py-20 md:py-28"><div className="reveal mx-auto flex w-[calc(100%-2.5rem)] max-w-[1160px] flex-col items-start justify-between gap-9 md:flex-row md:items-end"><div><p className="mb-4 text-xs font-semibold uppercase tracking-[.2em] text-[var(--accent)]">Have a project in mind?</p><h2 className="max-w-3xl font-display text-5xl font-medium leading-[.95] tracking-[-.07em] sm:text-7xl">Let’s make<br/>something matter.</h2></div><div className="flex flex-col items-start gap-5 md:items-end"><div className="contact-actions"><a href="mailto:meetngandhi@gmail.com" className="rounded-full contact-button px-6 py-3 text-sm font-semibold transition hover:-translate-y-1">Get in touch ↗</a><a href={resume} download="Meet-Gandhi-Resume.pdf" className="resume-link">Download resume <span aria-hidden="true">↓</span></a></div><ul className="flex gap-5 text-sm">{profiles.map((profile) => <li key={profile.label}><a href={profile.href} target="_blank" rel="noreferrer" className="underline underline-offset-4 transition hover:opacity-70">{profile.label}</a></li>)}</ul></div></div></section>
      </main>

      <div className="site-footer">
        <footer className="mx-auto flex w-[calc(100%-2.5rem)] max-w-[1160px] flex-wrap justify-between gap-3 py-6 text-xs text-[var(--muted)]"><span>© {new Date().getFullYear()} Meet Gandhi</span><a href="#top" className="transition hover:text-[var(--ink)]">Back to top ↑</a></footer>
      </div>
    </div>
  )
}

export default App
