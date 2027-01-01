import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import type { AiMessage } from '@/lib/aiAssistant'
import { clearPersistedConversation, getPersistedConversation } from '@/lib/aiAssistant'
import { AiFourDBridgeProvider } from '@/lib/aiFourDBridge'
import { useProject } from '@/lib/ProjectContext'
import { NAV, Sidebar } from './Sidebar'

// Dynamic browser tab title (2026-07-25, quality-of-life pass alongside the
// branding/theme work — confirmed via grep that document.title was never
// set anywhere in this app before, so every page/project showed the same
// bare "Prosota" tab regardless of where you actually were, unhelpful with
// several tabs open). Reuses Sidebar.tsx's own NAV list for the route->
// label mapping so this can never drift out of sync with the nav itself.
function useDocumentTitle() {
  const location = useLocation()
  const { selectedProject } = useProject()
  useEffect(() => {
    const page = NAV.find(({ to }) => location.pathname.startsWith(to))?.label
    document.title = [page, selectedProject?.name, 'Prosota Planner'].filter(Boolean).join(' — ')
  }, [location.pathname, selectedProject])
}

export function Layout({ children }: { children: React.ReactNode }) {
  useDocumentTitle()
  const { selectedProject } = useProject()
  return (
    // AiFourDBridgeProvider wraps both <main> (where FourD.tsx registers its
    // own tool handlers when mounted, see aiFourDBridge.tsx's own header on
    // why this can't be a normal top-down Context) and PoePanel (which
    // reads them) as siblings under the one shared provider instance.
    <AiFourDBridgeProvider>
      <div className="flex min-h-screen bg-gray-50 dark:bg-prosota-ink">
        <Sidebar />
        {/* Full page-content dark-mode pass (2026-08-03) — every routed page
            now carries its own dark: variants (see that session's plan), so
            this can finally follow the outer wrapper's own dark:bg-prosota-ink
            instead of the light-only bg-gray-50 the original shell-only pass
            (2026-07-25) deliberately pinned here to avoid dark-on-dark text. */}
        <main className="flex-1 overflow-auto bg-gray-50 dark:bg-prosota-ink">{children}</main>
        {selectedProject && <PoeLauncher key={selectedProject.id} projectId={selectedProject.id} />}
      </div>
    </AiFourDBridgeProvider>
  )
}

// Keep history mounted across navigation and panel closes, scoped to one
// project. Load code and history together on first use, before accepting a
// message that could race a late history response.
export function PoeLauncher({ projectId }: { projectId: string }) {
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState(false)
  const [panel, setPanel] = useState<typeof import('./PoePanel') | null>(null)
  const [messages, setMessages] = useState<AiMessage[]>([])

  async function show() {
    setOpen(true)
    if (panel || pending) return
    setPending(true)
    setFailed(false)
    try {
      const [module, saved] = await Promise.all([import('./PoePanel'), getPersistedConversation(projectId)])
      setMessages(saved)
      setPanel(module)
    } catch {
      setFailed(true)
    } finally {
      setPending(false)
    }
  }

  if (!open) return (
    <button
      onClick={show}
      aria-label="Open Poe — Planning Operations Expert"
      title="Poe — Planning Operations Expert. Ask about this project's schedule, risk, resources, cost, or ICD status — or ask it to review site photos, PDFs, and spreadsheets you attach"
      className="no-print fixed bottom-6 right-6 z-40 flex items-center gap-2 rounded-full bg-prosota-amber text-prosota-ink pl-4 pr-5 py-3 shadow-lg shadow-black/20 font-display font-semibold text-sm hover:brightness-105 active:brightness-95 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-prosota-amber dark:focus-visible:ring-offset-prosota-ink"
    >
      <span aria-hidden="true" className="text-lg leading-none">🪶</span>
      Poe
    </button>
  )
  if (!panel) return (
    <div className="no-print fixed bottom-6 right-6 z-40 flex items-center gap-3 rounded-xl border bg-white dark:bg-prosota-panel dark:text-prosota-paper dark:border-prosota-line px-4 py-3 shadow-lg text-sm">
      <span role={failed ? 'alert' : 'status'}>{failed ? 'Couldn’t open the saved conversation.' : 'Opening Poe…'}</span>
      {failed && <button className="font-semibold underline" onClick={show}>Retry</button>}
      <button onClick={() => setOpen(false)}>Close</button>
    </div>
  )
  return <panel.PoePanel
    projectId={projectId}
    onClose={() => setOpen(false)}
    messages={messages}
    onMessagesChange={setMessages}
    onClearConversation={async () => {
      await clearPersistedConversation(projectId)
      setMessages([])
    }}
  />
}
