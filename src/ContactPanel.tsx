import { ArrowUpRight, Code2, Mail, Phone, X } from 'lucide-react'
import { motion } from 'framer-motion'
import { useState, type FormEvent } from 'react'

const overlay = { hidden: { opacity: 0 }, show: { opacity: 1 }, exit: { opacity: 0 } }
const drawer = {
  hidden: { x: 80, opacity: 0 },
  show: { x: 0, opacity: 1, transition: { type: 'spring', stiffness: 280, damping: 28 } },
  exit: { x: 80, opacity: 0, transition: { duration: 0.22 } },
}
const item = { hidden: { y: 16, opacity: 0 }, show: { y: 0, opacity: 1 } }
const stagger = { show: { transition: { staggerChildren: 0.07, delayChildren: 0.08 } } }

export default function ContactPanel({ onClose }: { onClose: () => void }) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    if (data.get('website')) return
    setStatus('sending')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(data.entries())),
        signal: AbortSignal.timeout(15000),
      })
      const json = await res.json().catch(() => ({})) as { success?: boolean }
      if (!res.ok || !json.success) throw new Error()
      form.reset()
      setStatus('sent')
    } catch {
      setStatus('error')
    }
  }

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
            <motion.p variants={item} className="panel-subtitle">Bug, idea, or a really good opportunity? I'm listening.</motion.p>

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
              style={{ marginBottom: '2rem', display: 'inline-flex' }}
            >
              Download Resume <ArrowUpRight size={15} />
            </motion.a>

            <motion.div variants={item} className="panel-section-label">SEND A MESSAGE</motion.div>
            <motion.form variants={item} className="contact-panel-form" onSubmit={handleSubmit}>
              <label className="contact-honeypot" aria-hidden="true">
                Website<input name="website" type="text" tabIndex={-1} autoComplete="off" />
              </label>
              <div className="cpf-fields">
                <label>Your name<input name="name" type="text" placeholder="Name" autoComplete="name" maxLength={100} required /></label>
                <label>Your email<input name="email" type="email" placeholder="you@example.com" autoComplete="email" maxLength={254} required /></label>
                <label className="cpf-full">Your message<textarea name="message" placeholder="Describe the idea, the bug, or the opportunity…" rows={4} maxLength={5000} required /></label>
              </div>
              <button className="panel-btn panel-btn-primary" type="submit" disabled={status === 'sending'}>
                {status === 'sending' ? 'Sending…' : 'Send message'} <ArrowUpRight size={15} />
              </button>
              {status === 'sent' && <p className="cpf-status success" role="status">Thanks! Your message was sent.</p>}
              {status === 'error' && <p className="cpf-status error" role="status">Could not send. Email <a href="mailto:d62077299@gmail.com">d62077299@gmail.com</a> directly.</p>}
            </motion.form>
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  )
}
