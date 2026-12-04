import { ArrowUpRight, Code2, Mail, Volume2, VolumeX, X as XIcon, ChevronRight, Pause, RotateCcw } from 'lucide-react'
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

/* ─── Pause / Navigation Menu ─── */
function PauseMenu({ onClose, onOpen }: { onClose: () => void; onOpen: (id: string) => void }) {
  return (
    <motion.div
      className="pause-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <motion.div
        className="pause-panel"
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
      >
        {/* identity */}
        <div className="pause-identity">
          <span className="pause-mark">DP</span>
          <div>
            <div className="pause-name">DHRUV PATEL</div>
            <div className="pause-role">Full-Stack Developer · QA Automation Engineer</div>
          </div>
        </div>

        {/* destinations */}
        <nav className="pause-nav">
          {destinations.map((d, i) => (
            <motion.button
              key={d.id}
              className="pause-nav-item"
              onClick={() => { onOpen(d.id); onClose() }}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              style={{ '--cp-color': d.color } as never}
            >
              <span className="pause-nav-num">{d.number}</span>
              <span className="pause-nav-label">{d.label}</span>
              <ChevronRight size={13} className="pause-nav-arrow" />
            </motion.button>
          ))}
        </nav>

        {/* quick links */}
        <div className="pause-links">
          <a href="/resume.pdf" download className="pause-link">
            Resume <ArrowUpRight size={12} />
          </a>
          <a href="https://github.com/dhrupatel031205" target="_blank" rel="noreferrer" className="pause-link">
            GitHub <ArrowUpRight size={12} />
          </a>
          <a href="https://www.linkedin.com/in/dhruv-rakeshkumar-patel-8b78992a5/" target="_blank" rel="noreferrer" className="pause-link">
            LinkedIn <ArrowUpRight size={12} />
          </a>
          <a href="mailto:d62077299@gmail.com" className="pause-link">
            Email <ArrowUpRight size={12} />
          </a>
        </div>

        {/* controls reference */}
        <div className="pause-controls">
          <span className="pause-ctrl-row"><kbd>W A S D</kbd><span>drive</span></span>
          <span className="pause-ctrl-row"><kbd>SPACE</kbd><span>brake</span></span>
          <span className="pause-ctrl-row"><kbd>ENTER</kbd><span>open checkpoint</span></span>
          <span className="pause-ctrl-row"><kbd>R</kbd><span>reset position</span></span>
          <span className="pause-ctrl-row"><kbd>ESC</kbd><span>this menu</span></span>
        </div>

        <button className="pause-close" onClick={onClose} aria-label="Resume">
          <XIcon size={16} /> RESUME
        </button>
      </motion.div>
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
        initial={{ opacity: 0, x: 16 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 12 }}
        transition={{ duration: 0.22 }}
        style={{ '--cp-color': d.color } as never}
      >
        <span className="cp-hud-num">{d.number}</span>
        <div className="cp-hud-info">
          <strong>{d.label}</strong>
          <small>{d.desc}</small>
        </div>
        <button className="cp-hud-btn" onClick={() => onOpen(d.id)}>
          ENTER <ChevronRight size={12} />
        </button>
      </motion.div>
    </AnimatePresence>
  )
}

/* ─── Controls hint — auto-hides after first drive ─── */
function ControlsHint({ visible }: { visible: boolean }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="controls-hint"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 4 }}
          transition={{ duration: 0.3 }}
        >
          <span className="ch-group"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd><small>drive</small></span>
          <span className="ch-div" />
          <span className="ch-group"><kbd>SPACE</kbd><small>brake</small></span>
          <span className="ch-div" />
          <span className="ch-group"><kbd>ESC</kbd><small>menu</small></span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ─── Corner HUD — identity + sound + pause ─── */
function CornerHUD({ sound, onToggleSound, onPause }: {
  sound: boolean
  onToggleSound: () => void
  onPause: () => void
}) {
  return (
    <div className="corner-hud">
      <div className="corner-identity">
        <span className="corner-mark">DP</span>
        <span className="corner-name">DHRUV PATEL</span>
      </div>
      <div className="corner-actions">
        <button className="corner-btn" onClick={onToggleSound} aria-label="Toggle sound">
          {sound ? <Volume2 size={14} /> : <VolumeX size={14} />}
        </button>
        <button className="corner-btn" onClick={onPause} aria-label="Menu">
          <Pause size={14} />
        </button>
      </div>
    </div>
  )
}

/* ─── Main Experience ─── */
export default function App() {
  const [loaded, setLoaded] = useState(false)
  const [activePanel, setActivePanel] = useState<string | null>(null)
  const [pauseOpen, setPauseOpen] = useState(false)
  const [nearestCp, setNearestCp] = useState(-1)
  const [sound, setSound] = useState(false)
  const [showControls, setShowControls] = useState(true)
  const [heroVisible, setHeroVisible] = useState(true)

  const carStateRef = useRef({ t: 0, speed: 0, steer: 0 })
  const brakingRef = useRef(false)
  const keysRef = useRef<Set<string>>(new Set())
  const audio = useRef<{ context: AudioContext; gain: GainNode } | null>(null)
  const controlsTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const openPanel = useCallback((id: string) => { setActivePanel(id); setPauseOpen(false) }, [])
  const closePanel = useCallback(() => setActivePanel(null), [])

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

  // Lock body scroll always — full-screen experience
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement
      if (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName)) return
      const k = e.key.toLowerCase()

      if (k === 'escape') {
        if (activePanel) { closePanel(); return }
        setPauseOpen(v => !v)
        return
      }

      // Don't pass keys to driving when a panel/menu is open
      if (activePanel || pauseOpen) return

      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault()
      keysRef.current.add(k)

      if (k === 'r') { carStateRef.current = { t: 0, speed: 0, steer: 0 } }
      if (k === 'enter' && nearestCp !== -1) openPanel(destinations[nearestCp].id)
      if (k === 'm') toggleSound()

      if (['w', 's', 'a', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        setHeroVisible(false)
        if (controlsTimer.current) clearTimeout(controlsTimer.current)
        controlsTimer.current = setTimeout(() => setShowControls(false), 4000)
      }
    }
    const up = (e: KeyboardEvent) => {
      if (!activePanel && !pauseOpen) keysRef.current.delete(e.key.toLowerCase())
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up) }
  }, [nearestCp, activePanel, pauseOpen, openPanel, closePanel, toggleSound])

  // Clear keys when panel/menu opens so car doesn't keep moving
  useEffect(() => {
    if (activePanel || pauseOpen) keysRef.current.clear()
  }, [activePanel, pauseOpen])

  return (
    <>
      <AnimatePresence>
        {!loaded && <LoadingScreen onDone={() => setLoaded(true)} />}
      </AnimatePresence>

      {/* Full-screen 3D world */}
      <div className="fs-world">
        <Suspense fallback={null}>
          <ExperienceScene
            carStateRef={carStateRef}
            brakingRef={brakingRef}
            keysRef={keysRef}
            nearestCp={nearestCp}
            onNearCp={handleNearCp}
          />
        </Suspense>

        {/* Hero intro — fades on first drive */}
        <AnimatePresence>
          {heroVisible && (
            <motion.div
              className="world-copy"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ delay: 0.5, duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
            >
              <span className="world-eyebrow">
                FULL-STACK DEVELOPER <i /> QA AUTOMATION ENGINEER
              </span>
              <h1>Navigate my<br /><em>world of work.</em></h1>
              <p>Drive the circuit to explore, or press ESC for quick navigation.</p>
              <div className="hero-actions">
                <motion.button
                  className="hero-drive-btn"
                  onClick={() => { setHeroVisible(false); setShowControls(true) }}
                  whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                >
                  START DRIVING
                </motion.button>
                <motion.button
                  className="skip-intro"
                  onClick={() => setPauseOpen(true)}
                  whileHover={{ x: 3 }}
                >
                  QUICK NAVIGATION <ChevronRight size={12} />
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Checkpoint proximity HUD — top-right */}
        <div className="cp-hud-wrap">
          <CheckpointHUD nearestCp={nearestCp} onOpen={openPanel} />
        </div>

        {/* Controls hint — bottom-centre, auto-hides */}
        <div className="controls-hint-wrap">
          <ControlsHint visible={showControls && !heroVisible} />
        </div>

        {/* Corner HUD — top-left identity + sound + pause */}
        <CornerHUD sound={sound} onToggleSound={toggleSound} onPause={() => setPauseOpen(true)} />

        {/* Mobile touch controls */}
        <div className="mobile-drive">
          <button onPointerDown={() => keysRef.current.add('a')} onPointerUp={() => keysRef.current.delete('a')} onPointerLeave={() => keysRef.current.delete('a')} aria-label="Left">←</button>
          <button onPointerDown={() => keysRef.current.add('w')} onPointerUp={() => keysRef.current.delete('w')} onPointerLeave={() => keysRef.current.delete('w')} aria-label="Forward">▲</button>
          <button onPointerDown={() => keysRef.current.add('s')} onPointerUp={() => keysRef.current.delete('s')} onPointerLeave={() => keysRef.current.delete('s')} aria-label="Back">▼</button>
          <button onPointerDown={() => keysRef.current.add('d')} onPointerUp={() => keysRef.current.delete('d')} onPointerLeave={() => keysRef.current.delete('d')} aria-label="Right">→</button>
          <button className="mobile-brake" onPointerDown={() => keysRef.current.add(' ')} onPointerUp={() => keysRef.current.delete(' ')} onPointerLeave={() => keysRef.current.delete(' ')} onPointerCancel={() => keysRef.current.delete(' ')} aria-label="Brake">BRK</button>
          {nearestCp !== -1 && (
            <button className="mobile-enter" onClick={() => openPanel(destinations[nearestCp].id)}>ENTER</button>
          )}
          <button className="mobile-menu-fab" onClick={() => setPauseOpen(true)} aria-label="Menu">
            <Pause size={14} />
          </button>
        </div>
      </div>

      {/* Pause / navigation menu */}
      <AnimatePresence>
        {pauseOpen && (
          <PauseMenu key="pause" onClose={() => setPauseOpen(false)} onOpen={openPanel} />
        )}
      </AnimatePresence>

      {/* Portfolio panels */}
      <AnimatePresence>
        {activePanel === 'about'    && <AboutPanel    key="about"    onClose={closePanel} />}
        {activePanel === 'projects' && <ProjectsPanel key="projects" onClose={closePanel} />}
        {activePanel === 'skills'   && <SkillsPanel   key="skills"   onClose={closePanel} />}
        {activePanel === 'contact'  && <ContactPanel  key="contact"  onClose={closePanel} />}
      </AnimatePresence>
    </>
  )
}
