import { useEffect, useRef, useState } from 'react'
import { ProsotaLogo } from './ProsotaLogo'
import { PlannerReleases } from './PlannerReleases'
import './HomePage.css'

const navigation = [
  ['hp-main', 'Home'],
  ['software', 'Software'],
  ['consultancy', 'Consultancy'],
  ['training', 'Training'],
  ['about', 'About us'],
]

const sectors = [
  {
    name: 'Buildings',
    image: '/company/construction.webp',
    copy: 'Software, consultancy and practical training to help teams plan, control and simulate building projects from foundations to fit-out.',
  },
  {
    name: 'Infrastructure',
    image: '/company/infrastructure.webp',
    copy: 'Test a bridge build in 4D to see when crews need access, where temporary works go and how traffic can keep moving.',
  },
  {
    name: 'Energy',
    image: '/company/energy.webp',
    copy: 'Match equipment deliveries to installation windows, crew availability and commissioning dates on energy projects.',
  },
  {
    name: 'Engineering',
    image: '/company/engineering.webp',
    copy: 'Trace a design change through procurement and installation to see which handover dates are at risk.',
  },
]

const services = [
  {
    id: 'software',
    title: 'Software',
    summary: 'Bring schedules, costs, resources, risk and 4D/5D BIM together in Prosota Planner.',
    icon: <><rect x="3" y="4" width="34" height="26" rx="2.5" /><path d="M14 36h12M20 30v6M9 11h10v4H9zM16 19h14v4H16z" /></>,
  },
  {
    id: 'consultancy',
    title: 'Consultancy',
    summary: 'Work with us to build a programme, assess delays or simulate a construction sequence.',
    icon: <><path d="M5 35V21h7v14M17 35V15h7v20M29 35V9h6v26M3 35h34M4 14l9-8 7 3 11-7m-7 0h7v6" /></>,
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
          <p aria-live="polite" aria-atomic="true">{sector.copy}</p>
          <div className="hp-actions">
            <a className="hp-button" href="#capabilities">Explore services <Arrow direction="down" /></a>
            <a className="hp-button hp-secondary" href="#software">Prosota Planner <Arrow direction="up-right" /></a>
          </div>
        </div>
        <div className="hp-sectors" role="group" aria-label="Sectors we work in">
          <div className="hp-sector-list">
            {sectors.map(({ name }, i) => (
              <button key={name} aria-pressed={slide === i} onClick={() => setSlide(i)}>{name}</button>
            ))}
          </div>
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

function FortTowerSequence() {
  const player = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = player.current
    if (!video || !('IntersectionObserver' in window)) return

    // Start the silent demo only once it is in view. Keep native play,
    // seek and fullscreen available if autoplay is unavailable or unwanted.
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    if (motion.matches || connection?.saveData) return

    let inView = false
    let resume = true
    const update = () => {
      if (inView && !document.hidden && !motion.matches) {
        if (resume) {
          resume = false
          video.play().catch(() => { /* The visitor can still press Play. */ })
        }
      } else if (!video.paused && !document.fullscreenElement && !document.pictureInPictureElement) {
        // Only resume a video that we paused, never override the viewer.
        resume = true
        video.pause()
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio >= 0.4) inView = true
      else if (!entry.isIntersecting) inView = false
      else return
      update()
    }, { threshold: [0, 0.4] })
    observer.observe(video)
    document.addEventListener('visibilitychange', update)
    motion.addEventListener('change', update)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', update)
      motion.removeEventListener('change', update)
    }
  }, [])

  return (
    <figure id="workflow">
      <video
        ref={player}
        aria-label="Fort Tower, Level 11. Five-day construction sequence in Prosota Planner"
        aria-describedby="hp-sequence-summary"
        width="1920" height="1080"
        poster="/company/fort-tower-level-11.webp"
        src="/company/fort-tower-level-11.mp4"
        muted playsInline loop controls preload="none"
      >
        <a href="/company/fort-tower-level-11.mp4">Watch the Fort Tower construction sequence</a>
      </video>
      <figcaption id="hp-sequence-summary" className="sr-only">
        This silent 35-second demonstration follows a crane delivery and core climb, core and column
        pours, slab formwork and reinforcement, then the slab pour and perimeter screen lift.
        The programme highlights the corresponding activities as each day progresses.
      </figcaption>
    </figure>
  )
}

const consultancy = [
  [
    'Planning and scheduling',
    'We build and review programmes, check the critical path and test recovery options against milestones, access dates and available resources.',
  ],
  [
    'Project controls and analytics',
    'We compare progress and spend with the baseline, trace changes to their source and build dashboards that show where a decision is needed.',
  ],
  [
    'BIM and construction simulation',
    'We connect your model to the programme and visualise the build in 4D. Compare methods, check site logistics and explain the sequence to clients and delivery teams.',
  ],
]

export function HomePage({ onSignIn, onRequestAccess }: { onSignIn: () => void; onRequestAccess: () => void }) {
  return (
    <div className="homepage">
      <a className="hp-skip" href="#hp-main">Skip to content</a>
      <Header onSignIn={onSignIn} />
      <main id="hp-main" tabIndex={-1}>
        <SectorHero />
        <Services />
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
            <FortTowerSequence />
          </div>
          <div className="hp-wrap"><PlannerReleases onSignIn={onSignIn} /></div>
        </section>
        <section id="consultancy" className="hp-wrap hp-block hp-split">
          <div>
            <p className="hp-label">Consultancy</p>
            <h2>Project planning and controls</h2>
            <p className="hp-lead">
              From a tender programme to a recovery plan, we work alongside your team to test the sequence
              and explain what is driving time and cost.
            </p>
            <a className="hp-link" href="mailto:lsota@prosota.com?subject=Prosota%20consultancy%20enquiry">
              Discuss a project <Arrow direction="up-right" />
            </a>
          </div>
          <div className="hp-expertise">
            {consultancy.map(([title, copy], i) => (
              <details key={title} open={i === 0}>
                <summary>{title}</summary>
                <p>{copy}</p>
              </details>
            ))}
          </div>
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
              We’re a UK technology company specialising in project planning, project controls,
              Building Information Modelling (BIM) and construction simulation.
            </p>
            <p className="hp-description">
              Founded by planner and 4D specialist Louis Sota, Prosota develops software and works with teams across
              the buildings, infrastructure, energy and engineering sectors. Our aim is to make practical planning skills and
              simulation tools more accessible to the people delivering those projects.
            </p>
          </div>
        </section>
        <section id="contact" className="hp-contact">
          <div className="hp-wrap hp-block">
            <div>
              <p className="hp-label">Get in touch</p>
              <h2>Talk to us about your project.</h2>
              <p>Ask about Planner, discuss a project or tell us what your team wants to learn.</p>
            </div>
            <a className="hp-link" href="mailto:lsota@prosota.com">lsota@prosota.com <Arrow direction="up-right" /></a>
          </div>
        </section>
      </main>
      <footer className="hp-footer">
        <div className="hp-wrap">
          <Brand />
          <span>© {new Date().getFullYear()} Prosota Ltd</span>
          <a href="#releases">Planner releases</a>
          <a href="https://www.linkedin.com/company/prosota-ltd/">LinkedIn <Arrow direction="up-right" /></a>
          <a href="#hp-main">Back to top <Arrow direction="up" /></a>
        </div>
      </footer>
    </div>
  )
}
