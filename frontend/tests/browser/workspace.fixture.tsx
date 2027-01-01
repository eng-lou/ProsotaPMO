import React from 'react'
import { createRoot } from 'react-dom/client'
import { ErrorBoundary } from '../../src/components/ErrorBoundary'
import { PoeLauncher } from '../../src/components/Layout'
import { api } from '../../src/lib/api'
import { ProjectProvider, useProject } from '../../src/lib/ProjectContext'
import { useActiveScheduleVariant } from '../../src/lib/useScheduleVariant'
import { readPreference, savePreference } from '../../src/lib/sessionPreference'

const project = { id: 'sample', name: 'Sample', org_id: 'org', client_name: null, status: 'active' }
const variant = { id: '11111111-1111-1111-1111-111111111111', project_id: project.id, name: 'Master' }
const period = { id: 'current', schedule_variant_id: variant.id }

function check(value: unknown, message: string) {
  if (!value) throw Error(message)
}

function Picker() {
  const { selectedProject, selectProject } = useProject()
  return <button id="picker" onClick={() => selectProject(project)}>{selectedProject?.name ?? 'Choose'}</button>
}

function Consumer({ picker = false }) {
  const context = useActiveScheduleVariant(project.id, { loadList: picker })
  return <span data-ready={context.period?.id}>{context.variants.length}</span>
}

export async function run() {
  const host = document.createElement('div')
  document.body.append(host)
  const root = createRoot(host)
  const previous = api.defaults.adapter
  const requests: string[] = []
  const count = (url: string) => requests.filter(item => item === url).length
  const contextPath = '/api/v1/schedule-variants/context'
  const listPath = '/api/v1/schedule-variants/'
  const historyPath = '/api/v1/poe-conversations/sample'
  const waitFor = async (check: () => unknown, label: string) => {
    for (let i = 0; i < 400; i++) {
      if (check()) return
      await new Promise(r => setTimeout(r, 25))
    }
    throw Error('Timeout waiting for ' + label + ' — ' + host.innerText.slice(0, 180))
  }
  const button = (selector: string) => host.querySelector<HTMLButtonElement>(selector)
  const press = (label: string) => Array.from(host.querySelectorAll('button')).find(b => b.textContent === label)!.click()
  api.defaults.adapter = async config => {
    requests.push(config.url!)
    let data: unknown
    switch (config.url) {
      case contextPath: data = { variant, period }; break
      case listPath: data = [variant, { ...variant, id: 'second' }]; break
      case '/api/v1/periods/bootstrap': data = { id: 'period', project_id: project.id }; break
      case historyPath:
        if (count(historyPath) === 1) throw Error('Interrupted history load')
        data = { messages: [{ role: 'user', content: [{ type: 'text', text: 'Saved conversation' }] }] }
        break
      default: throw Error('Unexpected fixture request ' + config.url)
    }
    return { config, data, headers: {}, status: 200, statusText: 'OK' }
  }
  try {
    const select = (account: string, key: string) => root.render(
      <ProjectProvider key={key} userId={account} orgId="org"><Picker /></ProjectProvider>)
    select('alice', 'first')
    await waitFor(() => button('#picker'), 'project picker')
    button('#picker')!.click()
    await waitFor(() => host.innerText === 'Sample', 'selection')
    const prior = button('#picker')
    select('alice', 'again')
    await waitFor(() => button('#picker') !== prior && host.innerText === 'Sample', 'same-account restore')
    select('other', 'switch')
    await waitFor(() => host.innerText === 'Choose', 'other account')

    const descriptor = Object.getOwnPropertyDescriptor(window, 'sessionStorage')!
    try {
      Object.defineProperty(window, 'sessionStorage', { configurable: true, get() { throw Error('Policy') } })
      button('#picker')!.click()
      await waitFor(() => host.innerText === 'Sample', 'selection with blocked storage')
      savePreference('fixture', 'second')
      check(readPreference('fixture') === 'second', 'In-memory variant was dropped')
    } finally {
      Object.defineProperty(window, 'sessionStorage', descriptor)
    }

    root.render(<React.StrictMode>
      {Array.from({ length: 6 }, (_, i) => <Consumer key={i} />)}
      <PoeLauncher projectId={project.id} />
    </React.StrictMode>)
    await waitFor(() => host.querySelectorAll('[data-ready="current"]').length === 6, 'widget startup')
    check(count(contextPath) === 1 && count(listPath) === 0, 'Unexpected schedule requests')
    check(count(historyPath) === 0, 'Assistant history loaded before opening')
    button('[aria-label^="Open Poe"]')!.click()
    await waitFor(() => host.querySelector('[role=alert]'), 'history retry')
    press('Retry')
    await waitFor(() => host.innerText.includes('Saved conversation'), 'saved messages')
    button('[aria-label="Close Poe"]')!.click()
    await waitFor(() => button('[aria-label^="Open Poe"]'), 'closed panel')
    button('[aria-label^="Open Poe"]')!.click()
    await waitFor(() => host.innerText.includes('Saved conversation'), 'reopened conversation')
    check(count(historyPath) === 2 && count(listPath) === 0, 'History or list refetched unnecessarily')
    root.render(<Consumer picker />)
    await waitFor(() => host.innerText === '2', 'complete schedule picker')
    check(count(listPath) === 1, 'Picker needs one full list')

    let broken = true
    function Unstable() {
      if (broken) throw Error('Render interrupted')
      return <div>Recovered</div>
    }
    root.render(<><button id="other">Other view</button><ErrorBoundary workspace="Test view"><Unstable /></ErrorBoundary></>)
    await waitFor(() => host.querySelector('[role=alert]'), 'view alert')
    const outside = button('#other')
    check(outside, 'Navigation was lost')
    broken = false
    press('Retry view')
    await waitFor(() => host.innerText.includes('Recovered'), 'view recovery')
    check(outside === button('#other'), 'Retry remounted the sibling')
    return { passed: true, checks: ['account switch', 'blocked storage', 'shared reads', 'lazy history and retry', 'full picker', 'isolated recovery'] }
  } finally {
    root.unmount()
    host.remove()
    api.defaults.adapter = previous
  }
}
