import { ArrowDown, ArrowDownRight, ArrowUpRight, Check, Code2, Mail, MapPin, Menu, Moon, Phone, Radar, Sun, X } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'

const skills = [
  { title: 'QA & testing', tags: ['Manual testing', 'Functional', 'Regression', 'Smoke & sanity', 'UI testing', 'Cross-browser', 'Responsive', 'API testing', 'Test case design', 'Bug reporting', 'SDLC / STLC', 'Test automation'] },
  { title: 'Tools & frameworks', tags: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Next.js', 'Flask', 'Android Studio', 'MongoDB Atlas', 'Figma', 'Git & GitHub', 'REST APIs'] },
  { title: 'Languages', tags: ['JavaScript', 'Python', 'Java', 'SQL · MySQL', 'HTML', 'CSS'] },
]

const experience = [
  { role: 'QA Engineer', company: 'Linx Inc', dates: 'JUN 2026 — PRESENT', current: true, points: ['Execute manual and automated test suites to keep web applications functional, reliable, and less surprising.', 'Run functional, regression, smoke, sanity, cross-browser, and responsive tests—including the small screen someone will definitely use.', 'Validate API requests, responses, status codes, and data; work with product and engineering to triage defects.', 'Maintain test cases, results, and defect records, and bring QA feedback into requirement discussions.'] },
  { role: 'Associate Quality Assurance Engineer', company: 'Chaintech Network', dates: 'JAN 2026 — JUN 2026', points: ['Turned requirements into test cases across functional, regression, smoke, sanity, and UI testing. Details matter; so do the odd edge cases.', 'Started test automation efforts to supplement manual QA and improve testing efficiency and coverage.', 'Tracked defects through resolution and partnered with developers to verify the fix really fixed it.', 'Joined requirement reviews to align test coverage with product specifications—before “that was unexpected” became a release note.'] },
  { role: 'Quality Assurance Intern', company: 'Chaintech Network', dates: 'JUL 2025 — DEC 2025', points: ['Wrote manual test cases and performed functional testing for active client projects.', 'Reported and tracked bugs with clear reproduction steps. “It broke” is a start; reliable steps get it fixed.', 'Built practical experience with QA workflows, testing standards, SDLC, and STLC.'] },
]

const projects = [
  { number: '01', name: 'Gurve', description: 'Career mentorship for law students and young professionals. Less career-tab hoarding, more thoughtful direction.', url: 'https://gurve.co.in' },
  { number: '02', name: 'Apple Food', description: 'A product showcase for dehydrated onion, garlic, spices, and more. A lot of flavor, very little water.', url: 'https://applefood.in' },
  { number: '03', name: 'Lumiqs', description: 'An AI business consultant that turns founder questions into practical next steps. Fewer spreadsheet stares, clearer decisions.', url: 'https://lumiqs.in' },
  { number: '04', name: 'Trust Graph AI', description: 'Helps job seekers spot suspicious listings, verify recruiters, and report scams. “Pay us to get hired” deserves a second look.', url: 'https://trust-graph-ai-topaz.vercel.app/' },
  { number: '05', name: 'Pliora', description: 'External attack surface management and threat defense to help organizations find and manage security exposure before it finds them.', url: 'https://pliora.in' },
  { number: '06', name: 'Job Hunting', description: 'A job search app for exploring opportunities and organizing applications. One less spreadsheet called “final_final2.”', url: 'https://job-hunting-1707.vercel.app/' },
  { number: '07', name: 'Krishi Drishti AI', description: 'AI tools for crop health, disease detection, soil insights, and smart irrigation—useful intelligence for work that happens outdoors.', url: 'https://krishidrishtiai.vercel.app/' },
  { number: '08', name: 'VRC', description: 'An interactive parity checker that shows how VRC catches single-bit errors—and where double-bit errors slip past.', url: 'https://vrc-nine.vercel.app/' },
  { number: '09', name: 'KMP String Matching', description: 'A step-by-step KMP and LPS visualizer. Finally, an algorithm that remembers what you already told it.', url: 'https://kmp-string-matching.vercel.app/' },
]

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [theme, setTheme] = useState<'light' | 'dark'>(() => localStorage.getItem('portfolio-theme') === 'dark' ? 'dark' : 'light')
  const [contactStatus, setContactStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const closeMenu = () => setMenuOpen(false)
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('portfolio-theme', theme)
  }, [theme])
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('main > section'))
    const sequences = [
      ['.eyebrow', '.hero h1', '.hero-lede', '.hero-actions', '.hero-location', '.hero-visual', '.scroll-cue'],
      ['.section-kicker', '.intro-content', '.qa-card'],
      ['.section-heading', '.timeline-item'],
      ['.section-heading', '.project-card'],
      ['.section-heading', '.skill-group', '.education-line'],
      ['.section-kicker', '.contact-section h2', '.contact-direct', '.contact-form'],
    ]

    sections.forEach((section, sectionIndex) => {
      section.classList.add('section-reveal')
      const sequence = sequences[sectionIndex] ?? ['.section-kicker']
      const items = section.querySelectorAll<HTMLElement>(sequence.join(','))
      items.forEach((item, index) => {
        item.classList.add('reveal-item')
        item.style.setProperty('--reveal-delay', `${index * 95}ms`)
      })
    })

    const footer = document.querySelector<HTMLElement>('.footer-inner')
    if (footer) {
      footer.classList.add('section-reveal')
      footer.querySelectorAll<HTMLElement>('.brand,.footer-note,.social-links').forEach((item, index) => {
        item.classList.add('reveal-item')
        item.style.setProperty('--reveal-delay', `${index * 100}ms`)
      })
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      document.querySelectorAll('.section-reveal').forEach(item => item.classList.add('is-visible'))
      return
    }

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      })
    }, { threshold: 0.01, rootMargin: '0px' })

    document.querySelectorAll('.section-reveal').forEach(item => observer.observe(item))
    return () => observer.disconnect()
  }, [])
  const handleContactSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    const payload = Object.fromEntries(formData.entries())
    payload._subject = `Portfolio message from ${formData.get('name')}`
    setContactStatus('sending')
    try {
      const response = await fetch('https://formsubmit.co/ajax/d62077299@gmail.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      })
      const result = await response.json()
      if (!response.ok || !result.success) throw new Error('Message submission failed')
      form.reset()
      setContactStatus('sent')
    } catch {
      setContactStatus('error')
    }
  }

  return <>
    <header className="topbar">
      <a className="brand" href="#top" onClick={closeMenu}><span className="brand-mark">D<span>.</span></span><span>DHRUV PATEL</span></a>
      <div className="nav-area">
        <nav className={menuOpen ? 'nav-links open' : 'nav-links'}>
          <a href="#about" onClick={closeMenu}>About</a><a href="#experience" onClick={closeMenu}>Experience</a><a href="#projects" onClick={closeMenu}>Projects</a><a href="#skills" onClick={closeMenu}>Skills</a>
          <a className="nav-contact" href="#contact" onClick={closeMenu}>Let’s talk <ArrowUpRight size={15} /></a>
        </nav>
        <button className="theme-toggle" type="button" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`} title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}>{theme === 'light' ? <Moon size={18}/> : <Sun size={18}/>}</button>
      </div>
      <button className="menu-toggle" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
    </header>

    <main id="top">
      <section className="hero wrap">
        <div className="hero-copy">
          <div className="eyebrow"><span className="status-dot" /> QUALITY ASSURANCE ENGINEER <span className="eyebrow-line" /></div>
          <h1>Good software<br />doesn’t happen<br /><span>by accident.</span></h1>
          <p className="hero-lede">I’m Dhruv, a QA engineer who checks the obvious things, the edge cases, and the button everyone swears they only clicked once.</p>
          <div className="hero-actions"><a className="button button-primary" href="#experience">Explore my work <ArrowDownRight size={17} /></a><a className="text-link" href="/resume.pdf" download="Dhruv_Patel_QA_Resume.pdf">Download résumé <ArrowDown size={15} /></a></div>
          <div className="hero-location"><MapPin size={14} /> AHMEDABAD, INDIA <span className="location-divider" /> OPEN TO GREAT WORK</div>
        </div>
        <div className="hero-visual">
          <div className="photo-frame"><img src="/selfie.jpg" alt="Dhruv Patel" /><div className="frame-corner corner-tl"/><div className="frame-corner corner-br"/></div>
          <div className="visual-note note-top"><span>01 / 03</span><span>THE PERSON BEHIND THE TESTS</span></div>
          <div className="visual-note note-bottom"><span className="orbit-icon"><Radar size={20}/></span><span>CURIOUS BY DEFAULT<br/><b>PRECISE BY DESIGN</b></span><ArrowUpRight size={16}/></div>
          <div className="visual-index">D.P — 2026</div>
        </div>
        <a className="scroll-cue" href="#about"><span>SCROLL TO EXPLORE</span><ArrowDown size={14}/></a>
      </section>

      <section className="intro-section" id="about"><div className="wrap intro-grid">
        <div className="intro-aside"><div className="section-kicker"><span>01</span><span className="kicker-line"/> A LITTLE ABOUT ME</div><div className="qa-card"><div className="qa-card-icon"><Check size={18}/></div><span className="qa-card-label">MY QA DEFAULT</span><h3>Assume nothing.<br/><em>Verify everything.</em></h3><p>Good tests make edge cases visible before users find them.</p><div className="qa-card-steps"><span><i>01</i> Ask better questions</span><span><i>02</i> Follow the evidence</span><span><i>03</i> Verify the fix</span></div></div></div>
        <div className="intro-content"><h2>I help software earn<br/>its <em>green checkmark.</em></h2><div className="intro-lower"><p>I test MERN-stack web applications across the full QA cycle: turn requirements into useful test cases, validate fixes, and help teams ship with confidence. Including the flows that work beautifully until a real person touches them.</p><p>My full-stack foundation helps me ask better questions, work clearly with developers, and trace defects to their root cause. Bugs are much less mysterious when everyone speaks the same stack.</p></div><div className="stat-row"><div><strong>1<span>+</span></strong><small>YEAR IN QUALITY ASSURANCE</small></div><div><strong>03</strong><small>TEAMS &amp; ROLES</small></div><div><strong>06<span>+</span></strong><small>TESTING DISCIPLINES</small></div></div></div>
      </div></section>

      <section className="experience-section section-pad" id="experience"><div className="wrap"><div className="section-heading"><div><div className="section-kicker"><span>02</span><span className="kicker-line"/> WHERE I’VE BEEN</div><h2>Experience<span className="accent-dot">.</span></h2></div><p>I test the happy path, the edge cases, and the ones nobody remembered to mention.</p></div>
        <div className="timeline">{experience.map((job, i) => <article className="timeline-item" key={job.role}><div className="timeline-marker"><span>{String(i + 1).padStart(2, '0')}</span><i className={job.current ? 'marker-dot current' : 'marker-dot'} /></div><div className="timeline-main"><div className="job-heading"><div><h3>{job.role}</h3><p>{job.company}{job.current && <span className="now-badge"><span className="status-dot"/> CURRENT</span>}</p></div><span className="date-label">{job.dates}</span></div><ul>{job.points.map(point => <li key={point}><Check size={14}/>{point}</li>)}</ul></div></article>)}</div>
      </div></section>

      <section className="projects-section section-pad" id="projects"><div className="wrap"><div className="section-heading"><div><div className="section-kicker"><span>03</span><span className="kicker-line"/> SELECTED WORK</div><h2>Apps<span className="accent-dot">.</span></h2></div><p>A few useful things from the internet. Some even behave as expected.</p></div><div className="project-grid">{projects.map(project => <a className="project-card" href={project.url} key={project.name} target="_blank" rel="noreferrer"><div className="project-card-top"><span>{project.number} / APP</span><ArrowUpRight size={20}/></div><div className="project-card-body"><h3>{project.name}</h3><p>{project.description}</p></div><div className="project-card-bottom"><span>{project.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}</span></div></a>)}</div></div></section>

      <section className="skills-section section-pad" id="skills"><div className="wrap"><div className="section-heading"><div><div className="section-kicker"><span>04</span><span className="kicker-line"/> MY TOOLKIT</div><h2>Skills &amp; tools<span className="accent-dot">.</span></h2></div><p>The right mix of testing depth and technical context.</p></div><div className="skill-columns">{skills.map((group, i) => <article className="skill-group" key={group.title}><div className="skill-group-top"><span>0{i + 1}</span></div><h3>{group.title}</h3><div className="skill-tags">{group.tags.map(tag => <span key={tag}>{tag}</span>)}</div></article>)}</div><div className="education-line"><div><span className="edu-overline">CURRENTLY LEARNING &amp; GROWING</span><h3>B.Tech, Information Technology</h3><p>Lok Jagruti University <span>·</span> 2023 — 2027 <span>·</span> 7.35 CGPA through 5th semester</p></div><span className="edu-mark">LJU</span></div></div></section>

      <section className="contact-section" id="contact"><div className="wrap contact-inner"><div className="section-kicker"><span>05</span><span className="kicker-line"/> BUG, IDEA, OR A REALLY GOOD OPPORTUNITY?</div><h2>Let’s make it<br/><em>work beautifully.</em></h2><div className="contact-direct"><span className="contact-direct-label">OR REACH ME DIRECTLY</span><a href="mailto:d62077299@gmail.com"><Mail size={17}/><span><small>EMAIL</small><strong>d62077299@gmail.com</strong></span><ArrowUpRight size={15}/></a><a href="tel:+919099492577"><Phone size={17}/><span><small>PHONE</small><strong>+91 90994 92577</strong></span><ArrowUpRight size={15}/></a></div><form className="contact-form" onSubmit={handleContactSubmit}><div className="contact-fields"><label>Your name<input name="name" type="text" placeholder="Name" autoComplete="name" required /></label><label>Your email<input name="email" type="email" placeholder="you@example.com" autoComplete="email" required /></label><label className="phone-field">Your phone (optional)<input name="phone" type="tel" placeholder="+91 98765 43210" autoComplete="tel" /></label><label className="message-field">Your message<textarea name="message" placeholder="Describe the idea, the bug, or the edge case…" rows={4} required /></label></div><div className="contact-bottom"><button className="button button-light" type="submit" disabled={contactStatus === 'sending'}>{contactStatus === 'sending' ? 'Sending…' : 'Send a message'} <ArrowUpRight size={17}/></button><span>YOUR MESSAGE WILL BE SENT DIRECTLY TO MY EMAIL.</span></div>{contactStatus === 'sent' && <p className="contact-status success" role="status">Thanks! Your message was submitted.</p>}{contactStatus === 'error' && <p className="contact-status error" role="alert">Couldn’t send your message. Please email <a href="mailto:d62077299@gmail.com">d62077299@gmail.com</a> instead.</p>}</form></div><div className="contact-orb orb-one"/><div className="contact-orb orb-two"/></section>
    </main>

    <footer className="footer"><div className="wrap footer-inner"><a className="brand footer-brand" href="#top"><span className="brand-mark">D<span>.</span></span><span>DHRUV PATEL</span></a><span className="footer-note">MADE WITH CARE IN AHMEDABAD <span>© 2026</span></span><div className="social-links"><a href="mailto:d62077299@gmail.com" aria-label="Email Dhruv"><Mail size={17}/></a><a href="https://www.linkedin.com/in/dhruv-rakeshkumar-patel-8b78992a5/" target="_blank" rel="noreferrer" aria-label="LinkedIn"><ArrowUpRight size={17}/></a><a href="https://github.com/dhrupatel031205" target="_blank" rel="noreferrer" aria-label="GitHub"><Code2 size={17}/></a></div></div></footer>
  </>
}

export default App
