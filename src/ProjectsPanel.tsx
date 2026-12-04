import { ArrowUpRight, X } from 'lucide-react'
import { motion } from 'framer-motion'
import { projects } from './data'

const overlay = { hidden: { opacity: 0 }, show: { opacity: 1 }, exit: { opacity: 0 } }
const drawer = {
  hidden: { x: 80, opacity: 0 },
  show: { x: 0, opacity: 1, transition: { type: 'spring', stiffness: 280, damping: 28 } },
  exit: { x: 80, opacity: 0, transition: { duration: 0.22 } },
}
const item = { hidden: { y: 16, opacity: 0 }, show: { y: 0, opacity: 1 } }
const stagger = { show: { transition: { staggerChildren: 0.06, delayChildren: 0.08 } } }
const cardStagger = { show: { transition: { staggerChildren: 0.05, delayChildren: 0.2 } } }

export default function ProjectsPanel({ onClose }: { onClose: () => void }) {
  return (
    <motion.div
      className="panel-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Projects"
      variants={overlay}
      initial="hidden"
      animate="show"
      exit="exit"
    >
      <motion.div className="panel-backdrop" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} />
      <motion.div className="panel-drawer panel-projects" variants={drawer} initial="hidden" animate="show" exit="exit">
        <button className="panel-close" onClick={onClose} aria-label="Close panel"><X size={18} /></button>
        <div className="panel-scroll">
          <motion.div variants={stagger} initial="hidden" animate="show">
            <motion.div variants={item} className="panel-kicker">
              <span>02</span><span className="panel-kicker-line" /> SELECTED WORK
            </motion.div>
            <motion.h2 variants={item} className="panel-title">Apps &amp;<br /><em>Projects.</em></motion.h2>
            <motion.p variants={item} className="panel-subtitle">
              A few useful things from the internet. Some even behave as expected.
            </motion.p>
          </motion.div>

          <motion.div
            className="projects-panel-grid"
            variants={cardStagger}
            initial="hidden"
            animate="show"
          >
            {projects.map(p => (
              <motion.a
                key={p.name}
                href={p.url}
                target="_blank"
                rel="noreferrer"
                className="projects-panel-card"
                variants={item}
                whileHover={{ y: -4, borderColor: 'var(--accent2)' }}
                transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              >
                <div className="ppc-top">
                  <span className="ppc-num">{p.number}</span>
                  <ArrowUpRight size={18} className="ppc-arrow" />
                </div>
                <h3 className="ppc-name">{p.name}</h3>
                <p className="ppc-desc">{p.description}</p>
                <div className="ppc-tags">
                  {p.tags.map(t => <span key={t}>{t}</span>)}
                </div>
                <div className="ppc-url">{p.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}</div>
              </motion.a>
            ))}
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  )
}
