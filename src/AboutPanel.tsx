import { ArrowUpRight, X } from 'lucide-react'
import { motion } from 'framer-motion'

const overlay = { hidden: { opacity: 0 }, show: { opacity: 1 }, exit: { opacity: 0 } }
const drawer = {
  hidden: { x: 80, opacity: 0 },
  show: { x: 0, opacity: 1, transition: { type: 'spring', stiffness: 280, damping: 28 } },
  exit: { x: 80, opacity: 0, transition: { duration: 0.22 } },
}
const item = { hidden: { y: 16, opacity: 0 }, show: { y: 0, opacity: 1 } }
const stagger = { show: { transition: { staggerChildren: 0.07, delayChildren: 0.1 } } }

export default function AboutPanel({ onClose }: { onClose: () => void }) {
  return (
    <motion.div
      className="panel-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="About Dhruv Patel"
      variants={overlay}
      initial="hidden"
      animate="show"
      exit="exit"
    >
      <motion.div className="panel-backdrop" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} />
      <motion.div className="panel-drawer panel-about" variants={drawer} initial="hidden" animate="show" exit="exit">
        <button className="panel-close" onClick={onClose} aria-label="Close panel"><X size={18} /></button>
        <div className="panel-scroll">
          <motion.div variants={stagger} initial="hidden" animate="show">
            <motion.div variants={item} className="panel-kicker">
              <span>01</span><span className="panel-kicker-line" /> ABOUT ME
            </motion.div>
            <motion.h2 variants={item} className="panel-title">Dhruv<br /><em>Patel.</em></motion.h2>
            <motion.p variants={item} className="panel-role">Full-Stack Developer &amp; QA Automation Engineer</motion.p>

            <motion.div variants={item} className="panel-photo-row">
              <div className="panel-photo-wrap">
                <img src="/selfie.jpg" alt="Dhruv Patel" />
              </div>
              <div className="panel-intro-text">
                <p>I test MERN-stack web applications across the full QA cycle: turn requirements into useful test cases, validate fixes, and help teams ship with confidence—including the flows that work beautifully until a real person touches them.</p>
                <p>My full-stack foundation helps me ask better questions, work clearly with developers, and trace defects to their root cause. Bugs are much less mysterious when everyone speaks the same stack.</p>
                <div className="panel-stats">
                  <div><strong>1<span>+</span></strong><small>YEAR IN QA</small></div>
                  <div><strong>03</strong><small>TEAMS & ROLES</small></div>
                  <div><strong>06<span>+</span></strong><small>TESTING DISCIPLINES</small></div>
                </div>
              </div>
            </motion.div>

            <motion.div variants={item} className="panel-section-label">EDUCATION</motion.div>
            <motion.div variants={item} className="panel-edu-card">
              <div>
                <div className="panel-edu-degree">B.Tech, Information Technology</div>
                <div className="panel-edu-school">Lok Jagruti University · 2023 — 2027</div>
                <div className="panel-edu-cgpa">7.35 CGPA through 5th semester</div>
              </div>
              <span className="panel-edu-mark">LJU</span>
            </motion.div>

            <motion.div variants={item} className="panel-section-label">LOCATION</motion.div>
            <motion.p variants={item} className="panel-location">Ahmedabad, Gujarat, India</motion.p>

            <motion.div variants={item} className="panel-actions">
              <a href="/resume.pdf" download className="panel-btn panel-btn-primary">Download Resume <ArrowUpRight size={15} /></a>
              <a href="https://www.linkedin.com/in/dhruv-rakeshkumar-patel-8b78992a5/" target="_blank" rel="noreferrer" className="panel-btn panel-btn-ghost">LinkedIn <ArrowUpRight size={15} /></a>
            </motion.div>
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  )
}
