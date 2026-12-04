import { Check, X } from 'lucide-react'
import { motion } from 'framer-motion'
import { skills, experience } from './data'

const overlay = { hidden: { opacity: 0 }, show: { opacity: 1 }, exit: { opacity: 0 } }
const drawer = {
  hidden: { x: 80, opacity: 0 },
  show: { x: 0, opacity: 1, transition: { type: 'spring', stiffness: 280, damping: 28 } },
  exit: { x: 80, opacity: 0, transition: { duration: 0.22 } },
}
const item = { hidden: { y: 16, opacity: 0 }, show: { y: 0, opacity: 1 } }
const stagger = { show: { transition: { staggerChildren: 0.07, delayChildren: 0.08 } } }

export default function SkillsPanel({ onClose }: { onClose: () => void }) {
  return (
    <motion.div
      className="panel-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Skills and Experience"
      variants={overlay}
      initial="hidden"
      animate="show"
      exit="exit"
    >
      <motion.div className="panel-backdrop" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} />
      <motion.div className="panel-drawer panel-skills" variants={drawer} initial="hidden" animate="show" exit="exit">
        <button className="panel-close" onClick={onClose} aria-label="Close panel"><X size={18} /></button>
        <div className="panel-scroll">
          <motion.div variants={stagger} initial="hidden" animate="show">
            <motion.div variants={item} className="panel-kicker">
              <span>03</span><span className="panel-kicker-line" /> SKILLS & EXPERIENCE
            </motion.div>
            <motion.h2 variants={item} className="panel-title">Toolkit &amp;<br /><em>Journey.</em></motion.h2>

            <motion.div variants={item} className="panel-section-label">TECHNICAL SKILLS</motion.div>
            <motion.div variants={item} className="skills-panel-grid">
              {skills.map((group, i) => (
                <div key={group.title} className="spg-group">
                  <div className="spg-num">0{i + 1}</div>
                  <h3 className="spg-title">{group.title}</h3>
                  <div className="spg-tags">
                    {group.tags.map(t => <span key={t}>{t}</span>)}
                  </div>
                </div>
              ))}
            </motion.div>

            <motion.div variants={item} className="panel-section-label" style={{ marginTop: '2.5rem' }}>WORK EXPERIENCE</motion.div>
            <motion.div variants={item} className="skills-panel-timeline">
              {experience.map((job, i) => (
                <div key={job.role} className="spt-item">
                  <div className="spt-marker">
                    <span>{String(i + 1).padStart(2, '0')}</span>
                    <i className={job.current ? 'spt-dot current' : 'spt-dot'} />
                  </div>
                  <div className="spt-body">
                    <div className="spt-head">
                      <div>
                        <h3 className="spt-role">{job.role}</h3>
                        <p className="spt-company">
                          {job.company}
                          {job.current && <span className="spt-badge"><i className="spt-live" /> CURRENT</span>}
                        </p>
                      </div>
                      <span className="spt-dates">{job.dates}</span>
                    </div>
                    <ul className="spt-points">
                      {job.points.map(pt => (
                        <li key={pt}><Check size={13} />{pt}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </motion.div>

            <motion.div variants={item} className="panel-section-label" style={{ marginTop: '2.5rem' }}>EDUCATION</motion.div>
            <motion.div variants={item} className="panel-edu-card">
              <div>
                <div className="panel-edu-degree">B.Tech, Information Technology</div>
                <div className="panel-edu-school">Lok Jagruti University · 2023 — 2027</div>
                <div className="panel-edu-cgpa">7.35 CGPA through 5th semester</div>
              </div>
              <span className="panel-edu-mark">LJU</span>
            </motion.div>
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  )
}
