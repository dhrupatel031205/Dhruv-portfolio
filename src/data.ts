export const destinations = [
  { id: 'about', label: 'About Me', number: '01', color: '#78d5d0', desc: 'The driver behind the work' },
  { id: 'projects', label: 'Projects', number: '02', color: '#f5a66d', desc: 'Things built for the web' },
  { id: 'skills', label: 'Skills & Experience', number: '03', color: '#c4e783', desc: 'Tools, craft, and education' },
  { id: 'contact', label: 'Contact', number: '04', color: '#d8b5f2', desc: 'Start a conversation' },
]

export const projects = [
  { number: '01', name: 'Gurve', description: 'Career mentorship for law students and young professionals. Less career-tab hoarding, more thoughtful direction.', url: 'https://gurve.co.in', tags: ['React', 'Node.js', 'MongoDB'] },
  { number: '02', name: 'Apple Food', description: 'A product showcase for dehydrated onion, garlic, spices, and more. A lot of flavor, very little water.', url: 'https://applefood.in', tags: ['React', 'Express.js'] },
  { number: '03', name: 'Lumiqs', description: 'An AI business consultant that turns founder questions into practical next steps. Fewer spreadsheet stares, clearer decisions.', url: 'https://lumiqs.in', tags: ['React', 'AI', 'Node.js'] },
  { number: '04', name: 'Trust Graph AI', description: 'Helps job seekers spot suspicious listings, verify recruiters, and report scams.', url: 'https://trust-graph-ai-topaz.vercel.app/', tags: ['React', 'Python', 'AI'] },
  { number: '05', name: 'Pliora', description: 'External attack surface management and threat defense to help organizations find and manage security exposure.', url: 'https://pliora.in', tags: ['React', 'Node.js', 'Security'] },
  { number: '06', name: 'Job Hunting', description: 'A job search app for exploring opportunities and organizing applications. One less spreadsheet called "final_final2."', url: 'https://job-hunting-1707.vercel.app/', tags: ['React', 'MongoDB'] },
  { number: '07', name: 'Krishi Drishti AI', description: 'AI tools for crop health, disease detection, soil insights, and smart irrigation.', url: 'https://krishidrishtiai.vercel.app/', tags: ['Python', 'AI', 'Flask'] },
  { number: '08', name: 'VRC', description: 'An interactive parity checker that shows how VRC catches single-bit errors—and where double-bit errors slip past.', url: 'https://vrc-nine.vercel.app/', tags: ['JavaScript', 'HTML', 'CSS'] },
  { number: '09', name: 'KMP String Matching', description: 'A step-by-step KMP and LPS visualizer. Finally, an algorithm that remembers what you already told it.', url: 'https://kmp-string-matching.vercel.app/', tags: ['JavaScript', 'Algorithms'] },
]

export const skills = [
  { title: 'QA & Testing', tags: ['Manual Testing', 'Functional', 'Regression', 'Smoke & Sanity', 'UI Testing', 'Cross-browser', 'Responsive', 'API Testing', 'Test Case Design', 'Bug Reporting', 'SDLC / STLC', 'Test Automation', 'Selenium WebDriver', 'Playwright', 'Postman', 'JMeter', 'TestNG', 'Maven', 'Jira'] },
  { title: 'Frameworks & Tools', tags: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Next.js', 'Flask', 'Android Studio', 'MongoDB Atlas', 'Figma', 'Git & GitHub', 'REST APIs'] },
  { title: 'Languages', tags: ['JavaScript', 'Python', 'Java', 'SQL · MySQL', 'HTML', 'CSS'] },
]

export const experience = [
  {
    role: 'QA Engineer',
    company: 'Linx Inc',
    dates: 'JUN 2026 — PRESENT',
    current: true,
    points: [
      'Execute manual and automated test suites to keep web applications functional, reliable, and less surprising.',
      'Run functional, regression, smoke, sanity, cross-browser, and responsive tests—including the small screen someone will definitely use.',
      'Validate API requests, responses, status codes, and data; work with product and engineering to triage defects.',
      'Maintain test cases, results, and defect records, and bring QA feedback into requirement discussions.',
    ],
  },
  {
    role: 'Associate QA Engineer',
    company: 'Chaintech Network',
    dates: 'JAN 2026 — JUN 2026',
    current: false,
    points: [
      'Turned requirements into test cases across functional, regression, smoke, sanity, and UI testing.',
      'Started test automation efforts to supplement manual QA and improve testing efficiency and coverage.',
      'Tracked defects through resolution and partnered with developers to verify the fix really fixed it.',
      'Joined requirement reviews to align test coverage with product specifications.',
    ],
  },
  {
    role: 'QA Intern',
    company: 'Chaintech Network',
    dates: 'JUL 2025 — DEC 2025',
    current: false,
    points: [
      'Wrote manual test cases and performed functional testing for active client projects.',
      'Reported and tracked bugs with clear reproduction steps.',
      'Built practical experience with QA workflows, testing standards, SDLC, and STLC.',
    ],
  },
]
