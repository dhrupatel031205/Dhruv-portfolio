import { ArrowUpRight, Code2, Mail, Phone, X, MessageCircle } from 'lucide-react'
import { motion } from 'framer-motion'

const overlay = { hidden: { opacity: 0 }, show: { opacity: 1 }, exit: { opacity: 0 } }
const drawer = {
  hidden: { x: 80, opacity: 0 },
  show: { x: 0, opacity: 1, transition: { type: 'spring', stiffness: 280, damping: 28 } },
  exit: { x: 80, opacity: 0, transition: { duration: 0.22 } },
}
const item = { hidden: { y: 16, opacity: 0 }, show: { y: 0, opacity: 1 } }
const stagger = { show: { transition: { staggerChildren: 0.07, delayChildren: 0.08 } } }

const WA_URL = 'https://wa.me/919099492577?text=Hi%20Dhruv%2C%20I%20came%20across%20your%20portfolio%20and%20would%20love%20to%20connect!'

export default function ContactPanel({ onClose }: { onClose: () => void }) {
  return (
    <motion.div
      className="panel-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Contact"
      variants={overlay}
      initial="hidden"
      animate="show"
      exit="exit"
    >
      <motion.div className="panel-backdrop" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} />
      <motion.div className="panel-drawer panel-contact" variants={drawer} initial="hidden" animate="show" exit="exit">
        <button className="panel-close" onClick={onClose} aria-label="Close panel"><X size={18} /></button>
        <div className="panel-scroll">
          <motion.div variants={stagger} initial="hidden" animate="show">

            <motion.div variants={item} className="panel-kicker">
              <span>04</span><span className="panel-kicker-line" /> GET IN TOUCH
            </motion.div>
            <motion.h2 variants={item} className="panel-title">Let's make it<br /><em>work beautifully.</em></motion.h2>
            <motion.p variants={item} className="panel-subtitle">
              Bug, idea, or a really good opportunity? I'm listening.
            </motion.p>

            {/* WhatsApp CTA */}
            <motion.a
              variants={item}
              href={WA_URL}
              target="_blank"
              rel="noreferrer"
              className="wa-cta"
            >
              <MessageCircle size={20} />
              <span>
                <strong>Say Hi on WhatsApp</strong>
                <small>Opens a pre-filled message — just hit send</small>
              </span>
              <ArrowUpRight size={16} className="wa-cta-arrow" />
            </motion.a>

            {/* Social links */}
            <motion.div variants={item} className="contact-panel-direct">
              <a href="mailto:d62077299@gmail.com" className="cpd-link">
                <Mail size={16} />
                <span><small>EMAIL</small><strong>d62077299@gmail.com</strong></span>
                <ArrowUpRight size={14} />
              </a>
              <a href="tel:+919099492577" className="cpd-link">
                <Phone size={16} />
                <span><small>PHONE</small><strong>+91 90994 92577</strong></span>
                <ArrowUpRight size={14} />
              </a>
              <a href="https://www.linkedin.com/in/dhruv-rakeshkumar-patel-8b78992a5/" target="_blank" rel="noreferrer" className="cpd-link">
                <ArrowUpRight size={16} />
                <span><small>LINKEDIN</small><strong>dhruv-rakeshkumar-patel</strong></span>
                <ArrowUpRight size={14} />
              </a>
              <a href="https://github.com/dhrupatel031205" target="_blank" rel="noreferrer" className="cpd-link">
                <Code2 size={16} />
                <span><small>GITHUB</small><strong>dhrupatel031205</strong></span>
                <ArrowUpRight size={14} />
              </a>
            </motion.div>

            <motion.a
              variants={item}
              href="/resume.pdf"
              download
              className="panel-btn panel-btn-primary"
              style={{ display: 'inline-flex' }}
            >
              Download Resume <ArrowUpRight size={15} />
            </motion.a>

          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  )
}
