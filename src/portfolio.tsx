import { ArrowDownRight, ArrowUpRight, Code2, Gauge, Mail, Volume2, VolumeX, Menu, X as XIcon } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { destinations } from './data'
import AboutPanel from './AboutPanel'
import ProjectsPanel from './ProjectsPanel'
import SkillsPanel from './SkillsPanel'
import ContactPanel from './ContactPanel'

const ExperienceScene = lazy(() => import('./ExperienceScene'))

/* ─── Loading Screen ─── */
function LoadingScreen({ onDone }: { onDone: () => void }) {
  const [progress, setProgress] = useState(0)
  const [phase, setPhase] = useState(0)
  const [out, setOut] = useState(false)

  const phases = ['INITIALIZING CIRCUIT', 'LOADING ASSETS', 'PLACING CHECKPOINTS', 'STARTING ENGINE', 'READY']

  useEffect(() => {
    const steps = [18, 38, 62, 84, 100]
    let i = 0
    const tick = () => {
      if (i >= steps.length) {
        setTimeout(() => { setOut(true); setTimeout(onDone, 700) }, 400)
        return
      }
      setProgress(steps[i])
      setPhase(i)
      i++
      setTimeout(tick, 320 + i * 55)
    }
    setTimeout(tick, 250)
  }, [onDone])

  return (
    <motion.div
      className="loading-screen"
      animate={out ? { opacity: 0 } : { opacity: 1 }}
      transition={{ duration: 0.7, ease: 'easeInOut' }}
    >
      <div className="ls-bg-grid" />
      <div className="ls-inner">
        <motion.div
          className="ls-mark"
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
        >
          DP
        </motion.div>
        <motion.div
          className="ls-name"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          DHRUV PATEL
        </motion.div>
        <motion.div
          className="ls-sub"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        >
          FULL-STACK DEVELOPER · QA AUTOMATION ENGINEER
        </motion.div>
        <motion.div
          className="ls-bar-wrap"
          initial={{ opacity: 0, scaleX: 0.8 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ delay: 0.5, duration: 0.4 }}
        >
          <motion.div
            className="ls-bar"
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
          />
        </motion.div>
        <div className="ls-pct-row">
          <span className="ls-pct">{progress}%</span>
          <span className="ls-msg">{phases[phase]}</span>
        </div>
        <div className="ls-dots">
          {[0, 1, 2].map(i => (
            <motion.span
              key={i}
              className="ls-dot"
              animate={{ opacity: [0.2, 1, 0.2] }}
              transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
            />
          ))}
        </div>
      </div>
    </motion.div>
  )
}

/* ─── Racing World ─── */
function RacingWorld({ onOpen }: { onOpen: (id: string) => void }) {
  const [selected, setSelected] = useState(0)
  const [carPos, setCarPos] = useState(0)
  const [sound, setSound] = useState(false)
  const [braking, setBraking] = useState(false)
  const audio = useRef<{ context: AudioContext; gain: GainNode } | null>(null)

  const toggleSound = () => {
    if (!audio.current && typeof window.AudioContext !== 'undefined') {
      const ctx = new AudioContext()
      const gain = ctx.createGain(); gain.gain.value = 0
      const low = ctx.createOscillator(); low.type = 'sine'; low.frequency.value = 48
      const ot = ctx.createOscillator(); ot.type = 'sine'; ot.frequency.value = 96
      low.connect(gain); ot.connect(gain); gain.connect(ctx.destination); low.start(); ot.start()
      audio.current = { context: ctx, gain }
    }
    const on = !sound; setSound(on)
    if (audio.current) {
      if (on) { void audio.current.context.resume(); audio.current.gain.gain.setTargetAtTime(0.018, audio.current.context.currentTime, 0.25) }
      else audio.current.gain.gain.setTargetAtTime(0, audio.current.context.currentTime, 0.12)
    }
  }

  useEffect(() => () => { if (audio.current) void audio.current.context.close() }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement
      if (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'A'].includes(el.tagName)) return
      const k = e.key.toLowerCase()
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault()
      if (k === 'w' || k === 'arrowup' || k === 'd' || k === 'arrowright') {
        setBraking(false); setCarPos(v => (v + 1) % 4); setSelected(v => (v + 1) % 4)
      }
      if (k === 's' || k === 'arrowdown' || k === 'a' || k === 'arrowleft') {
        setBraking(false); setCarPos(v => (v + 3) % 4); setSelected(v => (v + 3) % 4)
      }
      if (k === ' ') setBraking(v => !v)
      if (k === 'enter') onOpen(destinations[selected].id)
      if (k === 'r') { setCarPos(0); setSelected(0); setBraking(false) }
      if (k === 'm') toggleSound()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selected, onOpen, sound])

  return (
    <section className="world-hero" id="top">
      <div className="world-grain" />

      {/* top bar */}
      <div className="world-topline">
        <a className="world-brand" href="#top">
          <span className="world-mark">DP</span>
          <span>DHRUV PATEL <small>PORTFOLIO / 2026</small></span>
        </a>
        <span className="world-live"><i /> INTERACTIVE PROFILE <b>AHMEDABAD, IN</b></span>
      </div>

      {/* hero copy */}
      <div className="world-copy">
        <motion.span
          className="world-eyebrow"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
        >
          FULL-STACK DEVELOPER <i /> QA AUTOMATION ENGINEER
        </motion.span>
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
        >
          Navigate my<br /><em>world of work.</em>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.6 }}
        >
          A little career, a little circuit. Take a lap or jump straight to what you came for.
        </motion.p>
        <motion.button
          className="skip-intro"
          onClick={() => onOpen('about')}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9, duration: 0.5 }}
          whileHover={{ x: 4 }}
        >
          SKIP THE DRIVE <ArrowDownRight size={13} />
        </motion.button>
      </div>

      {/* 3D stage */}
      <div className="circuit-stage" aria-label="Interactive racing circuit">
        <Suspense fallback={null}>
          <ExperienceScene carPos={carPos} braking={braking} />
        </Suspense>
        {/* CSS fallback layers */}
        <div className="world-horizon" /><div className="world-sun" />
        <div className="world-mountain mountain-a" /><div className="world-mountain mountain-b" />
        <div className="circuit-shadow" />
        <div className="circuit-track"><div className="track-centerline" /></div>
        <div className="world-trees trees-a">♠　♠　♠　♠　♠</div>
        <div className="world-trees trees-b">♠　♠　♠　♠</div>
        <div className="world-tower"><span>DP<br />STUDIO</span></div>

        {/* checkpoints */}
        {destinations.map((d, i) => (
          <button
            key={d.id}
            className={`checkpoint checkpoint-${i}${selected === i ? ' active' : ''}`}
            onClick={() => { setSelected(i); onOpen(d.id) }}
            style={{ '--checkpoint': d.color } as React.CSSProperties}
          >
            <span className="checkpoint-ring">{d.number}</span>
            <span className="checkpoint-label">
              <b>{d.label}</b>
              <small>{d.desc}</small>
            </span>
          </button>
        ))}

        {/* CSS car fallback */}
        <div className={`world-car car-pos-${carPos}${braking ? ' is-braking' : ''}`} aria-hidden="true">
          <span className="car-shadow" /><span className="car-body"><i /><b /></span><span className="car-glow" />
        </div>
      </div>

      {/* footer controls */}
      <div className="world-footer">
        <div className="world-hint">
          <Gauge size={15} />
          <span>DRIVE</span>
          <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>
          <small>or arrows</small>
          <span className="hint-divider" />
          <kbd>SPACE</kbd><small>brake</small>
          <kbd>ENTER</kbd><small>open</small>
          <kbd>R</kbd><small>reset</small>
          <kbd>M</kbd><small>sound</small>
        </div>
        <div className="world-actions">
          <motion.button
            onClick={() => onOpen(destinations[selected].id)}
            whileHover={{ y: -2, scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
          >
            Explore {destinations[selected].label} <ArrowDownRight size={16} />
          </motion.button>
          <a className="resume-link" href="/resume.pdf" download>RESUME <ArrowUpRight size={13} /></a>
          <button className="sound-toggle" onClick={toggleSound} aria-label="Toggle sound">
            {sound ? <Volume2 size={16} /> : <VolumeX size={16} />} SOUND {sound ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>

      {/* direct access */}
      <div className="world-shortcuts">
        DIRECT ACCESS <span />
        {destinations.map((d, i) => (
          <button key={d.id} onClick={() => { setSelected(i); onOpen(d.id) }}>
            {d.number} {d.label}
          </button>
        ))}
      </div>

      {/* mobile controls */}
      <div className="mobile-drive" aria-label="Touch driving controls">
        <button onClick={() => { setCarPos(v => (v + 3) % 4); setSelected(v => (v + 3) % 4) }} aria-label="Previous">←</button>
        <button onClick={() => { setCarPos(v => (v + 1) % 4); setSelected(v => (v + 1) % 4) }} aria-label="Next">→</button>
        <button onClick={() => onOpen(destinations[selected].id)} aria-label={`Open ${destinations[selected].label}`}>
          OPEN <ArrowDownRight size={14} />
        </button>
      </div>
    </section>
  )
}

/* ─── App ─── */
export default function App() {
  const [loaded, setLoaded] = useState(false)
  const [activePanel, setActivePanel] = useState<string | null>(null)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const openPanel = (id: string) => { setActivePanel(id); setMobileMenuOpen(false) }
  const closePanel = () => setActivePanel(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { closePanel(); setMobileMenuOpen(false) } }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    document.body.style.overflow = (activePanel || mobileMenuOpen) ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [activePanel, mobileMenuOpen])

  return (
    <>
      <AnimatePresence>
        {!loaded && <LoadingScreen onDone={() => setLoaded(true)} />}
      </AnimatePresence>

      {/* persistent nav */}
      <header className="topbar">
        <a className="brand" href="#top">
          <span className="brand-mark">D<span>.</span></span>
          <span>DHRUV PATEL</span>
        </a>
        <nav className="nav-links">
          {destinations.map(d => (
            <button key={d.id} className="nav-dest" onClick={() => openPanel(d.id)}>
              {d.label}
            </button>
          ))}
          <a className="nav-contact" href="mailto:d62077299@gmail.com">
            <Mail size={14} /> d62077299@gmail.com
          </a>
        </nav>
        <div className="nav-right">
          <div className="nav-social">
            <a href="https://github.com/dhrupatel031205" target="_blank" rel="noreferrer" aria-label="GitHub"><Code2 size={17} /></a>
            <a href="https://www.linkedin.com/in/dhruv-rakeshkumar-patel-8b78992a5/" target="_blank" rel="noreferrer" aria-label="LinkedIn"><ArrowUpRight size={17} /></a>
          </div>
          <button className="mobile-menu-btn" onClick={() => setMobileMenuOpen(v => !v)} aria-label="Menu">
            {mobileMenuOpen ? <XIcon size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {/* mobile menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            className="mobile-menu"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.25 }}
          >
            {destinations.map((d, i) => (
              <motion.button
                key={d.id}
                className="mobile-menu-item"
                onClick={() => openPanel(d.id)}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.06 }}
              >
                <span className="mobile-menu-num">{d.number}</span>
                {d.label}
              </motion.button>
            ))}
            <a className="mobile-menu-email" href="mailto:d62077299@gmail.com">
              <Mail size={14} /> d62077299@gmail.com
            </a>
          </motion.div>
        )}
      </AnimatePresence>

      <main>
        <RacingWorld onOpen={openPanel} />
      </main>

      <footer className="footer">
        <div className="wrap footer-inner">
          <a className="brand footer-brand" href="#top">
            <span className="brand-mark">D<span>.</span></span>
            <span>DHRUV PATEL</span>
          </a>
          <span className="footer-note">MADE WITH CARE IN AHMEDABAD <span>© 2026</span></span>
          <div className="social-links">
            <a href="mailto:d62077299@gmail.com" aria-label="Email"><Mail size={17} /></a>
            <a href="https://www.linkedin.com/in/dhruv-rakeshkumar-patel-8b78992a5/" target="_blank" rel="noreferrer" aria-label="LinkedIn"><ArrowUpRight size={17} /></a>
            <a href="https://github.com/dhrupatel031205" target="_blank" rel="noreferrer" aria-label="GitHub"><Code2 size={17} /></a>
          </div>
        </div>
      </footer>

      {/* overlay panels */}
      <AnimatePresence>
        {activePanel === 'about' && <AboutPanel key="about" onClose={closePanel} />}
        {activePanel === 'projects' && <ProjectsPanel key="projects" onClose={closePanel} />}
        {activePanel === 'skills' && <SkillsPanel key="skills" onClose={closePanel} />}
        {activePanel === 'contact' && <ContactPanel key="contact" onClose={closePanel} />}
      </AnimatePresence>
    </>
  )
}
