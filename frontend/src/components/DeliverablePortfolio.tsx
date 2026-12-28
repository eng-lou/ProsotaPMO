import { useState, type ReactNode } from 'react'

function Example({ title, children, description }: { title: string; children: ReactNode; description: string }) {
  return (
    <article className="hp-example">
      <p className="hp-demo-tag">Demonstration</p>
      <h3>{title}</h3>
      <div className="hp-sample">{children}</div>
      <p className="hp-sample-copy">{description}</p>
    </article>
  )
}

function Switch({ label, choices, second, onChange }: {
  label: string
  choices: [string, string]
  second: boolean
  onChange: (value: boolean) => void
}) {
  return (
    <div className="hp-toggle" role="group" aria-label={label}>
      {choices.map((choice, i) => (
        <button type="button" key={choice} aria-pressed={second === (i === 1)} onClick={() => onChange(i === 1)}>
          {choice}
        </button>
      ))}
    </div>
  )
}

function AssuranceReview() {
  const [corrected, setCorrected] = useState(false)
  return (
    <Example title="Programme assurance review"
      description="The first lift needs a signed-off crane pad. The review flags the missing link and shows how adding it changes the lift date.">
      <span className="hp-sample-label">Crane access · May</span>
      <div className="hp-sample-body hp-review" aria-live="polite">
        <div>Pad sign-off <b>14 May</b></div>
        <div>First lift <b>{corrected ? '15 May' : '12 May'}</b></div>
        <p className={corrected ? 'hp-review-ok' : 'hp-review-alert'}>
          {corrected ? 'Lift follows sign-off by one day' : 'Lift precedes sign-off by two days'}
        </p>
      </div>
      <Switch label="Programme logic" choices={['Submitted', 'Corrected']} second={corrected} onChange={setCorrected} />
    </Example>
  )
}

function PerformanceReport() {
  const [may, setMay] = useState(false)
  const { actual, target } = may ? { actual: 76, target: 80 } : { actual: 42, target: 48 }
  return (
    <Example title="Automated performance-reporting solution"
      description="Change the reporting month to refresh the figures. The same calculation feeds the dashboard and the monthly progress report.">
      <span className="hp-sample-label">Piles installed · Cumulative</span>
      <div className="hp-sample-body hp-report" aria-live="polite" aria-atomic="true">
        <div><strong>{actual}</strong> of {target} planned</div>
        <div className="hp-meter" aria-hidden="true"><span style={{ width: (actual / target * 100) + '%' }} /></div>
        <p>{target - actual} piles behind plan</p>
      </div>
      <Switch label="Reporting month" choices={['April', 'May']} second={may} onChange={setMay} />
    </Example>
  )
}

// The two work fronts share the same week. Changing the order swaps the complete and in-progress frames.
function SequenceStudy() {
  const [eastFirst, setEastFirst] = useState(false)
  const first = eastFirst ? 'East' : 'West'
  return (
    <Example title="Editable 4D sequencing study"
      description="Switch the order of the two wings to compare progress in week four. The linked model and programme let your team test a new sequence when access changes.">
      <span className="hp-sample-label">Concrete frame · Week 04</span>
      <div className="hp-sample-body hp-study" aria-live="polite" aria-atomic="true">
        <svg viewBox="0 0 300 130" role="img" aria-label={first + ' wing at level three, other wing at level one'}>
          <path d="M4 85 145 14 296 85 155 129Z" fill="#152e4d" stroke="#385678" />
          {['West', 'East'].map((wing, i) => (
            <g key={wing} transform={i ? 'translate(158 82)' : 'translate(22 82)'}>
              <text x="57" y="-68" fill="#e6edf7" textAnchor="middle" fontSize="16">{wing}</text>
              {[0, 1, 2].map(level => (
                <g key={level} transform={'translate(0 ' + (-level * 18) + ')'}
                  opacity={wing === first || level === 0 ? 1 : 0.16}>
                  <path d="M0 0v18m28-6v18m28-6v18m29-30v18m29-30v18" stroke="#c4d9fb" strokeWidth="2.2" />
                  <path d="M0 0 56 24 114 0v4L56 28 0 4Z" fill="#3469ae" />
                  <path d="M0 0 58-24 114 0 56 24Z" fill={wing === first ? '#2872df' : '#3a638c'} stroke="#96caff" />
                  <path d="M29-12 85 12M28 12 86-12" fill="none" stroke="#a1ceff" opacity=".6" />
                </g>
              ))}
            </g>
          ))}
        </svg>
      </div>
      <Switch label="Construction order" choices={['West first', 'East first']} second={eastFirst} onChange={setEastFirst} />
    </Example>
  )
}

export function DeliverablePortfolio() {
  return (
    <section id="portfolio" className="hp-wrap hp-block hp-portfolio" aria-labelledby="hp-portfolio-title">
      <p className="hp-label">Portfolio</p>
      <h2 id="hp-portfolio-title">Example deliverables</h2>
      <p className="hp-description">These demonstrations use fictional project data. No commissioned client work is shown.</p>
      <div className="hp-examples">
        <AssuranceReview />
        <PerformanceReport />
        <SequenceStudy />
      </div>
    </section>
  )
}
