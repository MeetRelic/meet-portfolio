import { useCallback, useEffect, useState } from 'react'
import LaunchIntro, { prefersStill } from './LaunchIntro.jsx'
import ProjectDisc from './ProjectDisc.jsx'
import DeveloperScene from './DeveloperScene.jsx'
import SunsetBackdrop from './SunsetBackdrop.jsx'
import { projects } from './projects.js'

const skills = ['Java', 'Spring Boot', 'Kafka', 'MongoDB', 'Kubernetes', 'Azure', 'Spring AI', 'MCP']

const profiles = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/meet-gandhi-2418b2180/' },
  { label: 'GitHub', href: 'https://github.com/MeetRelic' },
  { label: 'LeetCode', href: 'https://leetcode.com/u/meetngandhi/' },
]

const backgroundItems = [
  { icon: '🏦', label: 'Banking', top: '1%', left: '2%', tilt: '-7deg' },
  { icon: '↗', label: 'Finance', top: '4%', left: '20%', tilt: '5deg' },
  { icon: '📦', label: 'Shipping', top: '1%', left: '39%', tilt: '6deg' },
  { icon: '🚀', label: 'Delivery', top: '4%', left: '59%', tilt: '-4deg' },
  { icon: '∞', label: 'CI / CD', top: '1%', right: '2%', tilt: '4deg' },
  { icon: '☕', label: 'Java', bottom: '1%', left: '3%', tilt: '-5deg' },
  { icon: '🐍', label: 'Python', bottom: '4%', left: '19%', tilt: '7deg' },
  { icon: '◈', label: 'Databricks', bottom: '1%', left: '38%', tilt: '-6deg' },
  { icon: '🍃', label: 'MongoDB', bottom: '4%', left: '58%', tilt: '5deg' },
  { icon: '▰', label: 'Redis', bottom: '1%', left: '80%', tilt: '-5deg' },
  { icon: '◉', label: 'Kafka', bottom: '4%', right: '2%', tilt: '4deg' },
]

function App() {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('portfolio-theme')
    if (saved === 'light' || saved === 'dark') return saved
    return 'dark'
  })

  // The intro plays once per visit, and not for links into a section.
  const [introOpen, setIntroOpen] = useState(() => !sessionStorage.getItem('portfolio-intro') && !window.location.hash && !prefersStill())
  const closeIntro = useCallback(() => {
    sessionStorage.setItem('portfolio-intro', 'seen')
    setIntroOpen(false)
  }, [])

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
      {introOpen && <LaunchIntro onDone={closeIntro} />}
      <SunsetBackdrop />
      <div inert={introOpen}>
      <header className="mx-auto flex w-[calc(100%-2.5rem)] max-w-[1160px] items-center justify-between border-b border-[var(--line)] py-2">
        <a href="#top" className="font-display text-lg font-bold tracking-[-.08em]">MEET<span className="text-[var(--accent)]">.</span></a>
        <div className="flex items-center gap-3 sm:gap-4">
          <nav aria-label="Main navigation" className="flex items-center gap-4 text-xs text-[var(--muted)] sm:gap-6">
            <a className="transition hover:text-[var(--accent)]" href="#work">Work</a>
            <a className="transition hover:text-[var(--accent)]" href="#about">About</a>
            <a className="transition hover:text-[var(--accent)]" href="#contact">Contact</a>
          </nav>
          <button type="button" onClick={() => setIntroOpen(true)} aria-label="Replay the launch intro" title="Replay the launch intro" className="grid size-9 shrink-0 place-items-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-base transition hover:-translate-y-0.5 hover:border-[var(--accent)]"><span aria-hidden="true">🚀</span></button>
          <button type="button" onClick={toggleTheme} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`} aria-pressed={theme === 'dark'} title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`} className="theme-toggle group relative grid size-9 shrink-0 place-items-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-base transition hover:-translate-y-0.5 hover:border-[var(--accent)]">
            <span key={theme} className="theme-spark" aria-hidden="true">{theme === 'light' ? '🌙' : '☀️'}</span>
          </button>
        </div>
      </header>

      <main id="top">
        <section id="work" className="overflow-clip pb-16 pt-8 md:pb-20 md:pt-10">
          <div className="mx-auto w-[calc(100%-2.5rem)] max-w-[1160px]">
            <div className="reveal mb-7 flex flex-wrap items-end justify-between gap-4 md:mb-8"><div><h1 className="mb-3 text-xs font-semibold uppercase tracking-[.2em] text-[var(--accent)]">Meet Gandhi · Lead software engineer</h1><h2 className="font-display text-4xl font-medium tracking-[-.06em] sm:text-5xl">My experience<span className="text-[var(--accent)]">.</span></h2></div><p className="max-w-xs text-sm leading-6 text-[var(--muted)]">Every role, internship and personal project so far. Turn the disc by swiping, dragging or using the arrow keys, then tap a card to open it.</p></div>
            <ProjectDisc projects={projects} ready={!introOpen} />
          </div>
        </section>

        <section className="relative mx-auto grid w-[calc(100%-2.5rem)] max-w-[1160px] items-center gap-12 py-20 md:grid-cols-2 md:py-28">
          <div className="hero-sky" aria-hidden="true">
            {backgroundItems.map((item, index) => (
              <span key={item.label} className={`float-token float-token-${index + 1}`} style={{ top: item.top, right: item.right, bottom: item.bottom, left: item.left, '--tilt': item.tilt, animationDelay: `${index * -0.7}s` }}>
                <span className="float-token-icon">{item.icon}</span>{item.label}
              </span>
            ))}
          </div>
          <div className="reveal relative z-10">
            <p className="max-w-lg text-lg leading-8 text-[var(--muted)] sm:text-xl sm:leading-9">I’m Meet Gandhi, a lead software engineer with 7+ years of experience building scalable fintech, payment and trading platforms. I bring ideas to life with clarity, craft, and a bit of curiosity.</p>
            <a href="#contact" className="mt-8 inline-block rounded-full border border-[var(--line)] px-6 py-3 text-sm font-medium transition hover:-translate-y-0.5 hover:border-[var(--accent)]">Let’s talk</a>
          </div>
          <div className="relative z-10 mx-auto aspect-[4/5] w-full max-w-[400px] rotate-2 rounded-[45%_45%_8px_8px] neon-frame p-4 transition-transform duration-500 hover:rotate-0 md:justify-self-end">
            <DeveloperScene className="size-full rounded-[45%_45%_4px_4px]" />
            <span aria-hidden="true" className="absolute -right-5 top-12 grid size-16 place-items-center rounded-full neon-fill font-display text-2xl">✳</span>
          </div>
        </section>

        <section id="about" className="mx-auto grid w-[calc(100%-2.5rem)] max-w-[1160px] gap-8 py-20 md:grid-cols-[.8fr_1.2fr] md:gap-20 md:py-28">
          <div className="reveal"><p className="mb-3 text-xs font-semibold uppercase tracking-[.2em] text-[var(--accent)]">A little about me</p><h2 className="font-display text-4xl font-medium leading-tight tracking-[-.06em] sm:text-5xl">Curious by nature.<br/>Thoughtful by design.</h2></div>
          <div className="reveal"><p className="max-w-2xl text-lg leading-8 text-[var(--muted)]">I like turning complex ideas into clear, useful experiences. My work moves between payment architecture, distributed systems and AI-powered automation, guided by care for the details and the people on the other side of the screen.</p><div className="mt-8 flex flex-wrap gap-2">{skills.map((skill) => <span key={skill} className="rounded-full border border-[var(--line)] px-4 py-2 text-xs text-[var(--muted)]">{skill}</span>)}</div></div>
        </section>

        <section id="contact" className="contact-panel py-20 md:py-28"><div className="reveal mx-auto flex w-[calc(100%-2.5rem)] max-w-[1160px] flex-col items-start justify-between gap-9 md:flex-row md:items-end"><div><p className="mb-4 text-xs font-semibold uppercase tracking-[.2em] text-[var(--accent)]">Have a project in mind?</p><h2 className="max-w-3xl font-display text-5xl font-medium leading-[.95] tracking-[-.07em] sm:text-7xl">Let’s make<br/>something matter.</h2></div><div className="flex flex-col items-start gap-5 md:items-end"><a href="mailto:meetngandhi@gmail.com" className="rounded-full contact-button px-6 py-3 text-sm font-semibold transition hover:-translate-y-1">Get in touch ↗</a><ul className="flex gap-5 text-sm">{profiles.map((profile) => <li key={profile.label}><a href={profile.href} target="_blank" rel="noreferrer" className="underline underline-offset-4 transition hover:opacity-70">{profile.label}</a></li>)}</ul></div></div></section>
      </main>

      <div className="site-footer">
        <footer className="mx-auto flex w-[calc(100%-2.5rem)] max-w-[1160px] flex-wrap justify-between gap-3 py-6 text-xs text-[var(--muted)]"><span>© {new Date().getFullYear()} Meet Gandhi</span><a href="#top" className="transition hover:text-[var(--ink)]">Back to top ↑</a></footer>
      </div>
      </div>
    </div>
  )
}

export default App
