import { useEffect, useRef, useState } from 'react'
import { ProsotaLogo } from './ProsotaLogo'
import { PlannerReleases } from './PlannerReleases'
import { DeliverablePortfolio } from './DeliverablePortfolio'
import './HomePage.css'

const navigation = [
  ['hp-main', 'Home'],
  ['consultancy', 'Consultancy'],
  ['software', 'Software'],
  ['training', 'Training'],
  ['about', 'About us'],
]

const sectors = [
  {
    name: 'Buildings',
    image: '/company/construction.webp',
    copy: 'Test the floor cycle before the first concrete pour.',
  },
  {
    name: 'Infrastructure',
    image: '/company/infrastructure.webp',
    copy: 'Plan bridge works around live traffic.',
  },
  {
    name: 'Energy',
    image: '/company/energy.webp',
    copy: 'Align equipment deliveries with installation windows.',
  },
  {
    name: 'Engineering',
    image: '/company/engineering.webp',
    copy: 'Trace design changes through to handover.',
  },
]

const services = [
  {
    id: 'consultancy',
    title: 'Consultancy',
    summary: 'Contractors, consultancies and project owners can commission Prosota to deliver a defined package of work.',
    icon: <><path d="M5 35V21h7v14M17 35V15h7v20M29 35V9h6v26M3 35h34M4 14l9-8 7 3 11-7m-7 0h7v6" /></>,
  },
  {
    id: 'software',
    title: 'Software',
    summary: 'Bring schedules, costs, resources, risk and 4D/5D BIM together in Prosota Planner.',
    icon: <><rect x="3" y="4" width="34" height="26" rx="2.5" /><path d="M14 36h12M20 30v6M9 11h10v4H9zM16 19h14v4H16z" /></>,
  },
  {
    id: 'training',
    title: 'Training',
    summary: 'Develop practical planning and BIM skills using real project scenarios, programmes and models.',
    icon: <><path d="m2 14 18-9 18 9-18 9zM9 18v10q11 8 22 0V18M37 15v12m-1.5 5 1.5-5 1.5 5" /></>,
  },
]

function Arrow({ direction = 'right' }: { direction?: 'left' | 'right' | 'up-right' | 'down' | 'up' }) {
  return (
    <svg aria-hidden="true" className={`hp-arrow hp-arrow-${direction}`} width="20" height="20" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 12h17m-7-7 7 7-7 7" />
    </svg>
  )
}

function Brand() {
  return <a className="hp-brand" href="#hp-main" aria-label="Prosota home"><ProsotaLogo size={38} />Prosota</a>
}

function Header({ onSignIn }: { onSignIn: () => void }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('hp-main')
  const toggle = useRef<HTMLButtonElement>(null)
  const header = useRef<HTMLElement>(null)

  useEffect(() => {
    const sections = navigation.map(([id]) => document.getElementById(id))
    const update = () => {
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
      const current = atEnd ? sections[sections.length - 1] : sections.filter(section => section && section.getBoundingClientRect().top <= 125).pop()
      setActive(current?.id ?? 'hp-main')
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  useEffect(() => {
    if (!open) return
    const closeOutside = (event: Event) => {
      if (!header.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('focusin', closeOutside)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('focusin', closeOutside)
    }
  }, [open])

  return (
    <header className="hp-header" ref={header} onKeyDown={event => {
      if (open && event.key === 'Escape') {
        setOpen(false)
        toggle.current?.focus()
      }
    }}>
      <div className="hp-wrap hp-nav" onClick={event => {
        if ((event.target as Element).closest('a')) setOpen(false)
      }}>
        <Brand />
        <button className="hp-menu" ref={toggle} onClick={() => setOpen(!open)} aria-expanded={open}
          aria-controls="hp-navigation" aria-label={open ? 'Close navigation' : 'Open navigation'}>
          <svg aria-hidden="true" viewBox="0 0 24 24" width="25" height="25" stroke="currentColor" strokeWidth="1.8">
            <path d={open ? 'M4 4l16 16M20 4 4 20' : 'M2 5h20M2 12h20M2 19h20'} />
          </svg>
        </button>
        <nav id="hp-navigation" className={open ? 'hp-open' : ''} aria-label="Main navigation">
          {navigation.map(([id, label]) => (
            <a href={`#${id}`} key={id} aria-current={active === id ? 'location' : undefined}>{label}</a>
          ))}
          <a className="hp-menu-contact" href="#contact">Get in touch <Arrow direction="up-right" /></a>
        </nav>
        <div className="hp-nav-actions">
          <button className="hp-signin" onClick={onSignIn}>Planner sign in <Arrow direction="up-right" /></button>
          <a className="hp-button" href="#contact">Get in touch <Arrow direction="up-right" /></a>
        </div>
      </div>
    </header>
  )
}

function SectorHero() {
  const [slide, setSlide] = useState(0)
  const sector = sectors[slide]
  const change = (step: number) => setSlide(index => (index + step + sectors.length) % sectors.length)
  return (
    <section className="hp-hero" aria-labelledby="hp-heading">
      <img className="hp-scene" src={sector.image} alt="" />
      <div className="hp-wrap hp-hero-inner">
        <div className="hp-hero-copy">
          <h1 id="hp-heading">Plan. Control.<br />Simulate. <em>Deliver.</em></h1>
          <p>
            Specialist project planning, controls and digital delivery for clients, contractors and delivery partners.
            We combine consultancy, our own software and practical training to help teams plan complex projects,
            test construction sequences and make informed delivery decisions.
          </p>
          <div className="hp-actions">
            <a className="hp-button" href="#consultancy">Consultancy <Arrow direction="down" /></a>
            <a className="hp-button hp-secondary" href="#software">Prosota Planner <Arrow direction="down" /></a>
          </div>
        </div>
        <div className="hp-sectors" role="group" aria-label="Sectors we work in">
          <div className="hp-sector-list">
            {sectors.map(({ name }, i) => (
              <button key={name} aria-pressed={slide === i} onClick={() => setSlide(i)}>{name}</button>
            ))}
          </div>
          <span className="hp-sector-example" aria-live="polite" aria-atomic="true">{sector.copy}</span>
          <div className="hp-controls">
            <button aria-label="Previous sector" onClick={() => change(-1)}><Arrow direction="left" /></button>
            <button aria-label="Next sector" onClick={() => change(1)}><Arrow /></button>
          </div>
        </div>
      </div>
    </section>
  )
}

function Services() {
  return (
    <section className="hp-wrap hp-services" id="capabilities" aria-label="Our services">
      {services.map(({ id, title, summary, icon }) => (
        <a href={`#${id}`} key={id}>
          <svg width="42" height="42" viewBox="0 0 40 40" fill="none" stroke="currentColor"
            strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icon}</svg>
          <h2>{title} <Arrow direction="up-right" /></h2>
          <p>{summary}</p>
        </a>
      ))}
    </section>
  )
}

const activities = [
  { name: 'Site preparation', start: 0, width: 18 },
  { name: 'Foundations', start: 16, width: 25 },
  { name: 'Structure', start: 39, width: 29 },
  { name: 'Envelope', start: 65, width: 23 },
]

function ProgrammePreview() {
  const [revised, setRevised] = useState(false)
  const [phase, setPhase] = useState(3)
  return (
    <div className="hp-preview">
      <div className="hp-preview-top">
        <span>
          <i /> 4D CONSTRUCTION EXPLORER
        </span>
        <span>ILLUSTRATIVE PROJECT / 01</span>
      </div>
      <div className="hp-preview-title">
        <div>
          <span className="hp-small">RIVERSIDE / STRUCTURAL WORKS</span>
          <h3>Explore the construction sequence</h3>
        </div>
        <div className="hp-toggle" aria-label="Example programme scenario">
          <button aria-pressed={!revised} onClick={() => setRevised(false)}>
            Baseline
          </button>
          <button aria-pressed={revised} onClick={() => setRevised(true)}>
            +2 weeks
          </button>
        </div>
      </div>
      <div className="hp-preview-grid">
        <div className="hp-programme">
          <div className="hp-chart-heading">
            <span>ACTIVITY</span>
            <div>
              <span>W01</span>
              <span>W08</span>
              <span>W16</span>
              <span>W24</span>
            </div>
          </div>
          {activities.map((activity, i) => (
            <div className="hp-activity" key={activity.name}>
              <span>{activity.name}</span>
              <div className="hp-track">
                <span className="hp-baseline" style={{ left: `${activity.start}%`, width: `${activity.width}%` }} />
                <span
                  className={`hp-task hp-task-${i}`}
                  style={{
                    left: `${activity.start + (revised && i > 1 ? (100 / 24) * 2 : 0)}%`,
                    width: `${activity.width + (revised && i === 1 ? (100 / 24) * 2 : 0)}%`,
                  }}
                />
              </div>
            </div>
          ))}
          <div className="hp-chart-key">
            <span>
              <i /> Current sequence
            </span>
            <span>
              <i /> Baseline
            </span>
          </div>
          <div className="hp-example-note" aria-live="polite">
            <span aria-hidden="true">↳</span>
            <p>
              {revised
                ? 'The structure and envelope now start two weeks later. The grey bars show the original dates.'
                : 'Start with the baseline. Select “+2 weeks” to explore a longer foundation phase.'}
            </p>
          </div>
        </div>
        <div className="hp-model">
          <div className="hp-model-label">
            <span>4D / SEQUENCE STUDY</span>
            <span>ISOMETRIC</span>
          </div>
          <svg
            viewBox="0 0 380 240"
            role="img"
            aria-label="Illustrative structural model with highlighted construction phase"
          >
            <defs>
              <pattern id="hp-grid" width="32" height="18" patternUnits="userSpaceOnUse">
                <path d="M0 9L16 0L32 9L16 18Z" fill="none" stroke="#1C3049" strokeWidth=".6" />
              </pattern>
            </defs>
            <rect width="380" height="240" fill="url(#hp-grid)" />
            <g transform="translate(72 30)">
              <path d="M0 146L130 211L254 145L124 81Z" fill="#101F36" stroke="#345c91" />
              {[108, 72, 36].map((y, i) => (
                <g key={y} opacity={i >= phase ? 0.08 : revised && i === 2 ? 0.25 : 1}>
                  <path
                    d={`M22 ${y}L128 ${y + 53}L231 ${y}L125 ${y - 53}Z`}
                    fill={i === 2 ? '#2E7DF7' : '#1e477d'}
                    fillOpacity={i === 2 ? '.8' : '.85'}
                    stroke="#7ab9ff"
                    strokeWidth="1.2"
                  />
                  {[0, 1, 2, 3].map(j => (
                    <g key={j}>
                      <path
                        d={`M${22 + j * 35.3} ${y + j * 17.7}v34M${128 + j * 34.3} ${y + 53 - j * 17.7}v34`}
                        stroke="#b2d2fa"
                        strokeWidth="3"
                      />
                    </g>
                  ))}
                </g>
              ))}
            </g>
          </svg>
          <div className="hp-model-foot">
            <span>
              <i /> {revised ? 'Review revised timing' : 'Structure / planned sequence'}
            </span>
            <span>0{phase + 1} / 04</span>
          </div>
          <label className="hp-scrubber">
            <span>
              EXPLORE THE BUILD <b>{['Foundations', 'Level 01', 'Level 02', 'Structure'][phase]}</b>
            </span>
            <input
              aria-label="Construction phase"
              type="range"
              min="0"
              max="3"
              step="1"
              value={phase}
              onChange={event => setPhase(Number(event.target.value))}
            />
          </label>
        </div>
      </div>
      <div className="hp-preview-bottom">
        <span>
          Model <b>+</b> Programme <b>→</b> 4D <b>+</b> Project controls
        </span>
        <span>Example only · no live project data</span>
      </div>
    </div>
  )
}

const consultancy = [
  [
    'Planning and scheduling',
    'An editable programme, a critical path review and a prioritised list of actions to protect key milestones. Where dates are at risk, you can compare recovery options.',
  ],
  [
    'Project controls and analytics',
    'A dashboard and automated reporting pack linked to your schedule and cost data, with agreed performance measures and instructions for each reporting cycle.',
  ],
  [
    'BIM and 4D construction simulation',
    'An editable model linked to your programme, a sequence video for briefings and a record of access conflicts, logistics constraints and alternative methods.',
  ],
]

function Consultancy() {
  return (
    <section id="consultancy" className="hp-tint" aria-labelledby="hp-consultancy-title">
      <div className="hp-wrap hp-block hp-split hp-consultancy">
        <div>
          <p className="hp-label">Consultancy</p>
          <h2 id="hp-consultancy-title">Specialist planning, controls and digital delivery services</h2>
          <p className="hp-lead">
            Commission a single programme review or combine planning, reporting and 4D in one package.
            We’ll agree the scope, handover formats and delivery dates with you before work begins.
          </p>
          <div className="hp-actions">
            <a className="hp-button" href="mailto:lsota@prosota.com?subject=Prosota%20consultancy%20enquiry">
              Discuss a project <Arrow direction="up-right" />
            </a>
            <a className="hp-link" href="#portfolio">View examples <Arrow direction="down" /></a>
          </div>
        </div>
        <div className="hp-expertise">
          <p className="hp-label">What you receive</p>
          {consultancy.map(([title, copy]) => (
            <div key={title}>
              <h3>{title}</h3>
              <p>{copy}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function HomePage({ onSignIn, onRequestAccess }: { onSignIn: () => void; onRequestAccess: () => void }) {
  return (
    <div className="homepage">
      <a className="hp-skip" href="#hp-main">Skip to content</a>
      <Header onSignIn={onSignIn} />
      <main id="hp-main" tabIndex={-1}>
        <SectorHero />
        <Services />
        <Consultancy />
        <DeliverablePortfolio />
        <section id="software" className="hp-tint">
          <div className="hp-wrap hp-block hp-split hp-product">
            <div>
              <p className="hp-label">Flagship software</p>
              <h2>Prosota Planner</h2>
              <p className="hp-lead">
                Manage schedules, resources, costs and risks in one platform, with data analytics and 4D/5D BIM built in.
              </p>
              <p className="hp-description">
                Start with a blank programme or import Primavera P6 XML. Link activities to an IFC, FBX or glTF model
                to see when work happens and what it costs.
              </p>
              <div className="hp-actions">
                <button className="hp-button" onClick={onRequestAccess}>Request access <Arrow direction="up-right" /></button>
                <a className="hp-link" href="#releases">Web and Windows <Arrow direction="down" /></a>
              </div>
              <p className="hp-note">New accounts require approval.</p>
            </div>
            <div id="workflow"><ProgrammePreview /></div>
          </div>
          <div className="hp-wrap"><PlannerReleases onSignIn={onSignIn} /></div>
        </section>
        <section id="training" className="hp-training">
          <div className="hp-wrap hp-split">
            <img src="/company/training.webp" width="1536" height="1024" loading="lazy" alt="Planners reviewing a drawing alongside a 3D model and programme" />
            <div className="hp-block">
              <p className="hp-label">Training</p>
              <h2>Learn on a project.</h2>
              <p className="hp-lead">
                Our practical training is designed around the work planners do every day. Start with a programme,
                link it to a model and present the sequence to a delivery team.
              </p>
              <p className="hp-description">
                Have a model or programme in mind? Tell us what your team wants to practise and we can shape an exercise around it.
              </p>
              <a className="hp-button" href="mailto:lsota@prosota.com?subject=Prosota%20training%20enquiry">
                Enquire about training <Arrow direction="up-right" />
              </a>
            </div>
          </div>
        </section>
        <section className="hp-wrap hp-block hp-about hp-split" id="about">
          <div>
            <p className="hp-label">About us</p>
            <h2>Prosota Ltd</h2>
          </div>
          <div>
            <p className="hp-lead">
              Prosota is a UK delivery partner specialising in project planning, controls and digital delivery
              across buildings, infrastructure, energy and engineering.
            </p>
            <p className="hp-description">
              Planner and 4D specialist Louis Sota founded Prosota. We develop Prosota Planner and use it in our
              consultancy work. We also train teams to update their programmes, reports and 4D models as projects change.
            </p>
          </div>
        </section>
        <section id="contact" className="hp-contact">
          <div className="hp-wrap hp-block">
            <div>
              <p className="hp-label">Get in touch</p>
              <h2>Talk to us about your project.</h2>
              <p>Send us a project brief, ask about Planner or tell us what your team wants to learn.</p>
            </div>
            <a className="hp-link" href="mailto:lsota@prosota.com">lsota@prosota.com <Arrow direction="up-right" /></a>
          </div>
        </section>
      </main>
      <footer className="hp-footer">
        <div className="hp-wrap">
          <Brand />
          <span>© {new Date().getFullYear()} Prosota Ltd</span>
          <a href="#portfolio">Portfolio</a>
          <a href="#releases">Planner releases</a>
          <a href="https://www.linkedin.com/company/prosota-ltd/">LinkedIn <Arrow direction="up-right" /></a>
          <a href="#hp-main">Back to top <Arrow direction="up" /></a>
        </div>
      </footer>
    </div>
  )
}
