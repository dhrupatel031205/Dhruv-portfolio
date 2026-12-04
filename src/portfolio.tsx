import { ArrowUpRight, Code2, Mail, Volume2, VolumeX, Menu, X as XIcon, ChevronRight } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { lazy, Suspense, useEffect, useRef, useState, useCallback } from 'react'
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
      if (i >= steps.length) { setTimeout(() => { setOut(true); setTimeout(onDone, 700) }, 400); return }
      setProgress(steps[i]); setPhase(i); i++
      setTimeout(tick, 320 + i * 55)
    }
    setTimeout(tick, 250)
  }, [onDone])

  return (
    <motion.div className="loading-screen" animate={out ? { opacity: 0 } : { opacity: 1 }} transition={{ duration: 0.7 }}>
      <div className="ls-bg-grid" />
      <div className="ls-inner">
        <motion.div className="ls-mark" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}>DP</motion.div>
        <motion.div className="ls-name" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2, duration: 0.5 }}>DHRUV PATEL</motion.div>
        <motion.div className="ls-sub" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4, duration: 0.5 }}>FULL-STACK DEVELOPER · QA AUTOMATION ENGINEER</motion.div>
        <motion.div className="ls-bar-wrap" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
          <motion.div className="ls-bar" animate={{ width: `${progress}%` }} transition={{ duration: 0.4, ease: 'easeOut' }} />
        </motion.div>
        <div className="ls-pct-row">
          <span className="ls-pct">{progress}%</span>
          <span className="ls-msg">{phases[phase]}</span>
        </div>
        <div className="ls-dots">{[0, 1, 2].map(i => (
          <motion.span key={i} className="ls-dot" animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }} />
        ))}</div>
      </div>
    </motion.div>
  )
}

/* ─── Checkpoint HUD ─── */
function CheckpointHUD({ nearestCp, onOpen }: { nearestCp: number; onOpen: (id: string) => void }) {
  if (nearestCp === -1) return null
  const d = destinations[nearestCp]
  return (
    <AnimatePresence>
      <motion.div
        key={nearestCp}
        className="cp-hud"
        initial={{ opacity: 0, y: 12, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 8, scale: 0.97 }}
        transition={{ duration: 0.25 }}
        style={{ '--cp-color': d.color } as never}
      >
        <span className="cp-hud-num">{d.number}</span>
        <div className="cp-hud-info">
          <strong>{d.label}</strong>
          <small>{d.desc}</small>
        </div>
        <button className="cp-hud-btn" onClick={() => onOpen(d.id)}>
          ENTER <ChevronRight size={13} />
        </button>
      </motion.div>
    </AnimatePresence>
  )
}

/* ─── Controls overlay ─── */
function ControlsHint({ visible }: { visible: boolean }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div className="controls-hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <span className="ch-group"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> <small>drive</small></span>
          <span className="ch-div" />
          <span className="ch-group"><kbd>SPACE</kbd> <small>brake</small></span>
          <span className="ch-div" />
          <span className="ch-group"><kbd>ENTER</kbd> <small>open</small></span>
          <span className="ch-div" />
          <span className="ch-group"><kbd>R</kbd> <small>reset</small></span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ─── Racing World ─── */
function RacingWorld({ onOpen }: { onOpen: (id: string) => void }) {
  const [nearestCp, setNearestCp] = useState(-1)
  const [sound, setSound] = useState(false)
  const [showControls, setShowControls] = useState(true)
  const [heroVisible, setHeroVisible] = useState(true)

  // Shared mutable refs — no re-renders on every frame
  const carStateRef = useRef({ t: 0, speed: 0, steer: 0 })
  const brakingRef = useRef(false)
  const keysRef = useRef<Set<string>>(new Set())
  const audio = useRef<{ context: AudioContext; gain: GainNode } | null>(null)

  const handleNearCp = useCallback((cp: number) => setNearestCp(cp), [])

  const toggleSound = useCallback(() => {
    if (!audio.current && typeof window.AudioContext !== 'undefined') {
      const ctx = new AudioContext()
      const gain = ctx.createGain(); gain.gain.value = 0
      const low = ctx.createOscillator(); low.type = 'sine'; low.frequency.value = 48
      const ot = ctx.createOscillator(); ot.type = 'sine'; ot.frequency.value = 96
      low.connect(gain); ot.connect(gain); gain.connect(ctx.destination); low.start(); ot.start()
      audio.current = { context: ctx, gain }
    }
    setSound(prev => {
      const on = !prev
      if (audio.current) {
        if (on) { void audio.current.context.resume(); audio.current.gain.gain.setTargetAtTime(0.018, audio.current.context.currentTime, 0.25) }
        else audio.current.gain.gain.setTargetAtTime(0, audio.current.context.currentTime, 0.12)
      }
      return on
    })
  }, [])

  useEffect(() => () => { if (audio.current) void audio.current.context.close() }, [])

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement
      if (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName)) return
      const k = e.key.toLowerCase()
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault()
      keysRef.current.add(k)
      if (k === 'r') { carStateRef.current = { t: 0, speed: 0, steer: 0 } }
      if (k === 'enter' && nearestCp !== -1) onOpen(destinations[nearestCp].id)
      if (k === 'm') toggleSound()
      // hide hero on first drive
      if (['w', 's', 'a', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        setHeroVisible(false)
        setTimeout(() => setShowControls(false), 4000)
      }
    }
    const up = (e: KeyboardEvent) => keysRef.current.delete(e.key.toLowerCase())
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up) }
  }, [nearestCp, onOpen, toggleSound])

  return (
    <section className="world-hero" id="top">
      {/* 3D canvas */}
      <div className="circuit-stage" aria-label="Interactive racing circuit">
        <Suspense fallback={null}>
          <ExperienceScene
            carStateRef={carStateRef}
            brakingRef={brakingRef}
            keysRef={keysRef}
            nearestCp={nearestCp}
            onNearCp={handleNearCp}
          />
        </Suspense>
      </div>

      {/* Hero copy — fades out when driving starts */}
      <AnimatePresence>
        {heroVisible && (
          <motion.div
            className="world-copy"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ delay: 0.4, duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <span className="world-eyebrow">
              FULL-STACK DEVELOPER <i /> QA AUTOMATION ENGINEER
            </span>
            <h1>Navigate my<br /><em>world of work.</em></h1>
            <p>Drive the circuit to explore my portfolio, or jump straight to any section.</p>
            <div className="hero-actions">
              <motion.button
                className="hero-drive-btn"
                onClick={() => { setHeroVisible(false); setShowControls(true) }}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
              >
                START DRIVING
              </motion.button>
              <motion.button
                className="skip-intro"
                onClick={() => onOpen('about')}
                whileHover={{ x: 4 }}
              >
                SKIP EXPERIENCE <ArrowUpRight size={13} />
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Checkpoint proximity HUD */}
      <div className="cp-hud-wrap">
        <CheckpointHUD nearestCp={nearestCp} onOpen={onOpen} />
      </div>

      {/* Controls hint */}
      <div className="controls-hint-wrap">
        <ControlsHint visible={showControls && !heroVisible} />
      </div>

      {/* Bottom bar */}
      <div className="world-footer">
        <div className="world-dest-pills">
          {destinations.map((d, i) => (
            <button
              key={d.id}
              className="dest-pill"
              onClick={() => onOpen(d.id)}
              style={{ '--cp-color': d.color } as never}
            >
              <span className="dest-pill-num">{d.number}</span>
              {d.label}
            </button>
          ))}
        </div>
        <div className="world-actions">
          <a className="resume-link" href="/resume.pdf" download>
            RESUME <ArrowUpRight size={12} />
          </a>
          <button className="sound-toggle" onClick={toggleSound} aria-label="Toggle sound">
            {sound ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>
        </div>
      </div>

      {/* Mobile touch controls */}
      <div className="mobile-drive">
        <button
          onPointerDown={() => keysRef.current.add('a')}
          onPointerUp={() => keysRef.current.delete('a')}
          onPointerLeave={() => keysRef.current.delete('a')}
          aria-label="Left"
        >←</button>
        <button
          onPointerDown={() => keysRef.current.add('w')}
          onPointerUp={() => keysRef.current.delete('w')}
          onPointerLeave={() => keysRef.current.delete('w')}
          aria-label="Forward"
        >▲</button>
        <button
          onPointerDown={() => keysRef.current.add('s')}
          onPointerUp={() => keysRef.current.delete('s')}
          onPointerLeave={() => keysRef.current.delete('s')}
          aria-label="Back"
        >▼</button>
        <button
          onPointerDown={() => keysRef.current.add('d')}
          onPointerUp={() => keysRef.current.delete('d')}
          onPointerLeave={() => keysRef.current.delete('d')}
          aria-label="Right"
        >→</button>
        {nearestCp !== -1 && (
          <button className="mobile-enter" onClick={() => onOpen(destinations[nearestCp].id)}>
            ENTER
          </button>
        )}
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

      <header className="topbar">
        <a className="brand" href="#top">
          <span className="brand-mark">D<span>.</span></span>
          <span>DHRUV PATEL</span>
        </a>
        <nav className="nav-links">
          {destinations.map(d => (
            <button key={d.id} className="nav-dest" onClick={() => openPanel(d.id)}>{d.label}</button>
          ))}
          <a className="nav-resume" href="/resume.pdf" download>Resume <ArrowUpRight size={12} /></a>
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

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div className="mobile-menu" initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.22 }}>
            {destinations.map((d, i) => (
              <motion.button key={d.id} className="mobile-menu-item" onClick={() => openPanel(d.id)} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
                <span className="mobile-menu-num">{d.number}</span>{d.label}
              </motion.button>
            ))}
            <a className="mobile-menu-email" href="mailto:d62077299@gmail.com"><Mail size={13} /> d62077299@gmail.com</a>
          </motion.div>
        )}
      </AnimatePresence>

      <main><RacingWorld onOpen={openPanel} /></main>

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

      <AnimatePresence>
        {activePanel === 'about' && <AboutPanel key="about" onClose={closePanel} />}
        {activePanel === 'projects' && <ProjectsPanel key="projects" onClose={closePanel} />}
        {activePanel === 'skills' && <SkillsPanel key="skills" onClose={closePanel} />}
        {activePanel === 'contact' && <ContactPanel key="contact" onClose={closePanel} />}
      </AnimatePresence>
    </>
  )
}
