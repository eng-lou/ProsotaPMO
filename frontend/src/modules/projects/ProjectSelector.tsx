import axios from 'axios'
import { lazyPanel } from '@/components/LazyPanel'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth0 } from '@auth0/auth0-react'
import { FeedbackPanel } from '@/components/DeferredFeedbackPanel'
import { api } from '@/lib/api'
import { useCurrentUser } from '@/lib/CurrentUserContext'
import { useProject, type Project } from '@/lib/ProjectContext'
import { useFeedbackUnread } from '@/lib/useFeedbackUnread'
import { pruneRemovedProjectFiles } from '@/lib/fileCache'

const ProjectTransferPanel = lazyPanel(() => import('./ProjectTransferPanel').then(m => ({ default: m.ProjectTransferPanel })))
const AccessManagerPanel = lazyPanel(() => import('@/components/AccessManagerPanel').then(m => ({ default: m.AccessManagerPanel })))

export function ProjectSelector() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [transfer, setTransfer] = useState<{ project?: Project } | null>(null)
  const [creating, setCreating] = useState(false)
  const [newName, setNewName] = useState('')
  const [newClient, setNewClient] = useState('')
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [working, setWorking] = useState(false)
  // Inline rename/duplicate form, one row at a time — mirrors the app's
  // established "click an action, an inline input replaces the row's normal
  // content, Save/Cancel" pattern (e.g. CalendarWidget's Edit) rather than a
  // separate modal (2026-07-06, per Maro: "allow me to duplicate a project...
  // and rename ofcourse").
  const [rowAction, setRowAction] = useState<{ mode: 'rename' | 'duplicate'; project: Project; value: string; requestId?: string } | null>(null)
  const [restoreTarget, setRestoreTarget] = useState<Project | null>(null)
  const [restoreSource, setRestoreSource] = useState('')
  const [restoreMessage, setRestoreMessage] = useState('')
  const [restoreBusy, setRestoreBusy] = useState(false)
  const [rowActionError, setRowActionError] = useState<string | null>(null)
  const [rowActionBusy, setRowActionBusy] = useState(false)
  const { selectProject, clearProject } = useProject()
  const navigate = useNavigate()
  const { currentUser } = useCurrentUser()
  const { user, logout } = useAuth0()
  // Access Manager (2026-08-25, moved+renamed 2026-08-27 per Maro) — lives
  // here rather than the Sidebar because it's an account-level concern, not
  // a project one, and the Sidebar only mounts once a project's selected;
  // a super user shouldn't need to pick a project first just to review access.
  const [accessManagerOpen, setAccessManagerOpen] = useState(false)
  // Feedback (2026-08-27, per Maro) — reachable here too, alongside the
  // Sidebar's own trigger, since this is the first screen after login and
  // shouldn't require picking a project first just to report an issue.
  const [feedbackOpen, setFeedbackOpen] = useState(false)
  const { hasUnread: hasUnreadFeedback, refresh: refreshUnreadFeedback } = useFeedbackUnread()

  const refresh = () =>
    api.get<Project[]>('/api/v1/projects/')
      .then(r => { setProjects(r.data); setError(null); void pruneRemovedProjectFiles(r.data.map(p => p.id)) })
      .catch(err => {
        // Was a bare "Failed to load projects" with the real error
        // discarded entirely — same swallowed-error bug class this app has
        // hit and fixed repeatedly (MaterialPresetPicker.tsx's own
        // handleSave, FourD.tsx's collectionErrorMessage/clashErrorMessage);
        // without the real status/detail, a backend outage (as opposed to,
        // say, an auth problem) is indistinguishable from the browser.
        const detail = axios.isAxiosError(err) && typeof err.response?.data?.detail === 'string' ? err.response.data.detail : null
        const status = axios.isAxiosError(err) ? err.response?.status ?? (err.code === 'ECONNABORTED' ? 'timeout' : err.message) : null
        setError(detail ? `Failed to load projects: ${detail}` : status ? `Failed to load projects (${status})` : 'Failed to load projects')
      })
      .finally(() => setLoading(false))

  useEffect(() => {
    refresh()
  }, [])

  const handleSelect = (project: Project) => {
    selectProject(project)
    navigate('/dashboard')
  }

  const toggleSelected = (id: string) => {
    if (restoreBusy) return
    setRestoreTarget(null)
    setRestoreMessage('')
    setSelectedIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const selectedProjects = projects.filter(p => selectedIds.has(p.id))

  const handleSetStatus = async (status: 'active' | 'archived') => {
    setWorking(true)
    setError(null)
    try {
      await Promise.all(
        selectedProjects.map(p => api.patch(`/api/v1/projects/${p.id}`, { status }))
      )
      setSelectedIds(new Set())
      await refresh()
    } catch {
      setError(`Failed to update ${selectedProjects.length > 1 ? 'projects' : 'project'}`)
    } finally {
      setWorking(false)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm(
      `Permanently delete ${selectedProjects.length} project${selectedProjects.length > 1 ? 's' : ''}?\n\n` +
      `${selectedProjects.map(p => p.name).join(', ')}\n\n` +
      `This removes everything in ${selectedProjects.length > 1 ? 'them' : 'it'} — schedule, cost plan, risks, ` +
      `ICD log, resources, calendars — for good. This cannot be undone. If you just want to hide old projects, ` +
      `use Archive instead.`
    )) return
    setWorking(true)
    setError(null)
    try {
      await Promise.all(selectedProjects.map(p => api.delete(`/api/v1/projects/${p.id}`)))
      setSelectedIds(new Set())
      await refresh()
    } catch {
      setError(`Failed to delete ${selectedProjects.length > 1 ? 'projects' : 'project'}`)
    } finally {
      setWorking(false)
    }
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim()) return
    try {
      const { data } = await api.post<Project>('/api/v1/projects/', {
        name: newName.trim(),
        client_name: newClient.trim() || null,
      })
      setProjects(prev => [...prev, data])
      setCreating(false)
      setNewName('')
      setNewClient('')
    } catch (err) {
      setError(axios.isAxiosError(err) && typeof err.response?.data?.detail === 'string'
        ? err.response.data.detail
        : 'Failed to create project')
    }
  }

  const startRename = (project: Project) => {
    setRowAction({ mode: 'rename', project, value: project.name })
    setRowActionError(null)
  }

  const startDuplicate = (project: Project) => {
    setRowAction({ mode: 'duplicate', project, requestId: crypto.randomUUID(), value: `${project.name} (Copy)` })
    setRowActionError(null)
  }

  const cancelRowAction = () => {
    setRowAction(null)
    setRowActionError(null)
  }

  const confirmRowAction = async () => {
    if (!rowAction || !rowAction.value.trim()) return
    setRowActionBusy(true)
    setRowActionError(null)
    try {
      if (rowAction.mode === 'rename') {
        const { data } = await api.patch<Project>(`/api/v1/projects/${rowAction.project.id}`, {
          name: rowAction.value.trim(),
        })
        setProjects(prev => prev.map(p => p.id === data.id ? data : p))
      } else {
        const { data } = await api.post<Project>(`/api/v1/projects/${rowAction.project.id}/duplicate`, {
          name: rowAction.value.trim(), request_id: rowAction.requestId,
        }, { timeout: 300000 })
        setProjects(prev => [...prev, data])
      }
      setRowAction(null)
    } catch (err) {
      const detail = axios.isAxiosError(err) && typeof err.response?.data?.detail === 'string' ? err.response.data.detail : undefined
      setRowActionError(detail ?? (rowAction.mode === 'rename' ? 'Failed to rename project' : 'Failed to duplicate project'))
    } finally {
      setRowActionBusy(false)
    }
  }

  const restoreModels = async () => {
    if (!restoreTarget || !restoreSource || restoreBusy) return
    setRestoreBusy(true)
    setRestoreMessage('')
    try {
      const { data } = await api.post<{ models: number; site_objects: number; links: number }>(
        `/api/v1/projects/${restoreTarget.id}/restore-3d`, { source_project_id: restoreSource }, { timeout: 300000 },
      )
      setRestoreMessage(`Restored to ${restoreTarget.name}: ${data.models} model files, ${data.site_objects} site objects and ${data.links} activity links.`)
      setRestoreTarget(null)
    } catch (err) {
      setRestoreMessage(axios.isAxiosError(err) && typeof err.response?.data?.detail === 'string'
        ? err.response.data.detail : 'Could not confirm the restore. Reopen the project to check its models before retrying.')
    } finally {
      setRestoreBusy(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-prosota-ink">
        <span className="text-gray-400 dark:text-prosota-muted text-sm">Loading projects…</span>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-prosota-ink flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-2xl">
        <div className="mb-8 flex items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-prosota-paper">Select a project</h1>
            <p className="text-gray-500 dark:text-prosota-muted text-sm mt-1">Choose a project to continue into Prosota Planner</p>
          </div>
          <div className="shrink-0 flex items-center gap-3 mt-1">
            <button
              onClick={() => setFeedbackOpen(true)}
              title="Report an issue or leave feedback"
              className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-prosota-muted hover:text-gray-900 dark:hover:text-prosota-paper transition-colors"
            >
              💬 Feedback…
              {hasUnreadFeedback && <span className="w-1.5 h-1.5 rounded-full bg-red-500" />}
            </button>
            {currentUser?.is_super_user && (
              <button
                onClick={() => setAccessManagerOpen(true)}
                title="Review pending access requests and see who's using the app"
                className="text-xs text-gray-500 dark:text-prosota-muted hover:text-gray-900 dark:hover:text-prosota-paper transition-colors"
              >
                🔑 Access Manager…
              </button>
            )}
          </div>
        </div>
        {accessManagerOpen && <AccessManagerPanel onClose={() => setAccessManagerOpen(false)} />}
        {feedbackOpen && <FeedbackPanel onClose={() => { setFeedbackOpen(false); refreshUnreadFeedback() }} />}

        {error && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 rounded-md text-red-700 dark:text-red-400 text-sm flex items-center justify-between gap-3">
            {error}
            <button
              onClick={() => { setError(null); setLoading(true); refresh() }}
              className="shrink-0 text-red-700 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 font-medium underline"
            >
              Retry
            </button>
          </div>
        )}

        <button disabled={!!transfer} onClick={() => setTransfer({})} className="mb-3 text-sm font-medium text-blue-600 dark:text-prosota-azure disabled:opacity-50">Import project…</button>
        {transfer && <ProjectTransferPanel key={transfer.project?.id ?? 'import'} project={transfer.project} onClose={() => setTransfer(null)} onImported={() => { void refresh() }} />}

        {selectedIds.size > 0 && (
          <div className="mb-3 flex items-center gap-3 bg-blue-50 dark:bg-prosota-azure/10 border border-blue-200 dark:border-prosota-azure/30 rounded-lg px-4 py-2.5">
            <span className="text-xs font-medium text-blue-800 dark:text-prosota-azure">{selectedIds.size} selected</span>
            <button
              onClick={() => handleSetStatus('active')}
              disabled={working}
              className="text-xs text-green-700 hover:text-green-800 font-medium disabled:opacity-50"
            >
              Set Active
            </button>
            <button
              onClick={() => handleSetStatus('archived')}
              disabled={working}
              className="text-xs text-gray-600 dark:text-prosota-muted hover:text-gray-800 font-medium disabled:opacity-50"
            >
              Archive
            </button>
            {selectedProjects.length === 1 && projects.length > 1 && (
              <button disabled={restoreBusy} onClick={() => {
                setRestoreTarget(selectedProjects[0])
                setRestoreSource('')
                setRestoreMessage('')
              }} className="text-xs text-blue-600 dark:text-prosota-azure font-medium">Restore 3D/IFC</button>
            )}
            <button
              onClick={handleDelete}
              disabled={working}
              className="text-xs text-red-600 dark:text-red-400 hover:text-red-700 font-medium disabled:opacity-50"
            >
              Delete
            </button>
            <button
              disabled={restoreBusy}
              onClick={() => { setSelectedIds(new Set()); setRestoreTarget(null); setRestoreMessage('') }}
              className="text-xs text-gray-400 dark:text-prosota-muted hover:text-gray-600 dark:hover:text-prosota-paper ml-auto"
            >
              Clear
            </button>
          </div>
        )}

        {restoreTarget && (
          <div className="mb-3 rounded-lg border dark:border-prosota-line p-4 space-y-2 text-sm">
            <p className="font-medium dark:text-prosota-paper">Restore 3D/IFC into {restoreTarget.name}</p>
            <label className="block dark:text-prosota-muted">
              Source project
              <select className="block w-full mt-1 rounded border p-2 dark:bg-prosota-panel dark:border-prosota-line"
                value={restoreSource} disabled={restoreBusy} onChange={e => setRestoreSource(e.target.value)}>
                <option value="">Choose the original project</option>
                {projects.filter(p => p.id !== restoreTarget.id).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </label>
            <p className="text-xs text-gray-500 dark:text-prosota-muted">Copies saved models and site objects. Activity links use the matching schedule variant and activity code.</p>
            <div className="flex gap-3">
              <button disabled={!restoreSource || restoreBusy} onClick={restoreModels}
                className="rounded px-3 py-1.5 bg-blue-600 text-white disabled:opacity-50">
                {restoreBusy ? 'Restoring...' : 'Restore models and links'}
              </button>
              <button disabled={restoreBusy} onClick={() => { setRestoreTarget(null); setRestoreMessage('') }}
                className="dark:text-prosota-muted">Cancel</button>
            </div>
          </div>
        )}
        {restoreMessage && <p role="status" className="mb-3 text-sm dark:text-prosota-paper">{restoreMessage}</p>}

        <div className="space-y-3 mb-6">
          {projects.map(project => {
            const activeAction = rowAction?.project.id === project.id ? rowAction : null
            return (
              <div
                key={project.id}
                className="w-full flex items-center gap-3 bg-white dark:bg-prosota-panel border border-gray-200 dark:border-prosota-line rounded-lg px-5 py-4 hover:border-blue-400 hover:shadow-sm transition-all group"
              >
                {activeAction ? (
                  <div className="flex-1 flex items-center gap-2 min-w-0">
                    <input
                      autoFocus
                      value={activeAction.value}
                      onChange={e => setRowAction({ ...activeAction, value: e.target.value })}
                      onKeyDown={e => { if (e.key === 'Enter') confirmRowAction(); if (e.key === 'Escape') cancelRowAction() }}
                      className="flex-1 min-w-0 border border-blue-400 dark:bg-prosota-panel2 dark:text-prosota-paper rounded-md px-3 py-1.5 text-sm focus:outline-none"
                    />
                    <button
                      onClick={confirmRowAction}
                      disabled={rowActionBusy || !activeAction.value.trim()}
                      className="shrink-0 text-xs px-3 py-1.5 rounded-md bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:opacity-50"
                    >
                      {rowActionBusy ? (activeAction.mode === 'duplicate' ? 'Duplicating…' : 'Saving…') : activeAction.mode === 'duplicate' ? 'Duplicate' : 'Save'}
                    </button>
                    <button
                      onClick={cancelRowAction}
                      disabled={rowActionBusy}
                      className="shrink-0 text-xs px-3 py-1.5 rounded-md text-gray-500 dark:text-prosota-muted hover:bg-gray-100 dark:hover:bg-prosota-panel2 disabled:opacity-50"
                    >
                      Cancel
                    </button>
                    {rowActionError && <span className="shrink-0 text-xs text-red-600 dark:text-red-400">{rowActionError}</span>}
                  </div>
                ) : (
                  <>
                    <input
                      type="checkbox"
                      checked={selectedIds.has(project.id)}
                      onChange={() => toggleSelected(project.id)}
                      onClick={e => e.stopPropagation()}
                      className="shrink-0"
                    />
                    <button onClick={() => handleSelect(project)} className="flex-1 text-left flex items-center justify-between min-w-0">
                      <div className="min-w-0">
                        <p className="font-medium text-gray-900 dark:text-prosota-paper group-hover:text-blue-600 truncate">{project.name}</p>
                        {project.client_name && (
                          <p className="text-sm text-gray-500 dark:text-prosota-muted mt-0.5 truncate">{project.client_name}</p>
                        )}
                      </div>
                      <span className={`shrink-0 ml-3 text-xs px-2 py-1 rounded-full font-medium ${
                        project.status === 'active'
                          ? 'bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-400'
                          : 'bg-gray-100 dark:bg-prosota-panel2 text-gray-500 dark:text-prosota-muted'
                      }`}>
                        {project.status}
                      </span>
                    </button>
                    <div className="shrink-0 flex items-center gap-2">
                      <button disabled={!!transfer} onClick={() => setTransfer({ project })} className="text-xs text-blue-600 dark:text-prosota-azure font-medium disabled:opacity-50">Export project</button>
                      <button
                        onClick={e => { e.stopPropagation(); startRename(project) }}
                        className="text-xs text-gray-400 dark:text-prosota-muted hover:text-blue-600 font-medium"
                      >
                        Rename
                      </button>
                      <button
                        onClick={e => { e.stopPropagation(); startDuplicate(project) }}
                        className="text-xs text-gray-400 dark:text-prosota-muted hover:text-blue-600 font-medium"
                      >
                        Duplicate
                      </button>
                    </div>
                  </>
                )}
              </div>
            )
          })}

          {projects.length === 0 && !creating && !error && (
            <p className="text-gray-400 dark:text-prosota-muted text-sm text-center py-8">
              No projects yet. Create your first one below.
            </p>
          )}
        </div>

        {creating ? (
          <form onSubmit={handleCreate} className="bg-white dark:bg-prosota-panel border border-gray-200 dark:border-prosota-line rounded-lg p-5 space-y-3">
            <h2 className="font-medium text-gray-900 dark:text-prosota-paper text-sm">New project</h2>
            <input
              autoFocus
              type="text"
              placeholder="Project name"
              value={newName}
              onChange={e => setNewName(e.target.value)}
              className="w-full border border-gray-300 dark:border-prosota-line dark:bg-prosota-panel2 dark:text-prosota-paper rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="text"
              placeholder="Client name (optional)"
              value={newClient}
              onChange={e => setNewClient(e.target.value)}
              className="w-full border border-gray-300 dark:border-prosota-line dark:bg-prosota-panel2 dark:text-prosota-paper rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700"
              >
                Create
              </button>
              <button
                type="button"
                onClick={() => setCreating(false)}
                className="text-gray-500 dark:text-prosota-muted px-4 py-2 rounded-md text-sm hover:bg-gray-100 dark:hover:bg-prosota-panel2"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <button
            onClick={() => setCreating(true)}
            className="text-sm text-blue-600 dark:text-prosota-azure hover:text-blue-700 dark:hover:text-prosota-cyan font-medium"
          >
            + New project
          </button>
        )}

        <div className="mt-8 pt-4 border-t border-gray-200 dark:border-prosota-line">
          <p className="text-xs text-gray-500 dark:text-prosota-muted truncate mb-2">{user?.email}</p>
          <button
            onClick={() => {
              // Same "clear the stashed project before logging out" reasoning
              // as Sidebar.tsx's own Sign out button — harmless here since
              // this page only ever renders with no project selected, but
              // keeps the two sign-out paths identical rather than one of
              // them silently depending on it never mattering.
              clearProject()
              logout({ logoutParams: { returnTo: window.location.origin } })
            }}
            className="text-xs text-gray-500 dark:text-prosota-muted hover:text-gray-900 dark:hover:text-prosota-paper transition-colors"
          >
            Sign out
          </button>
        </div>
      </div>
    </div>
  )
}
