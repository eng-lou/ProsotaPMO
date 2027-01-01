import { readPreference, savePreference } from './sessionPreference'
import { undoHistory } from './undoHistory'
import { createContext, useContext, useLayoutEffect, useState } from 'react'

export interface Project {
  id: string
  org_id: string
  name: string
  client_name: string | null
  status: string
}

interface ProjectContextValue {
  selectedProject: Project | null
  selectProject: (project: Project) => void
  clearProject: () => void
}

const ProjectContext = createContext<ProjectContextValue | null>(null)

const STORAGE_KEY = 'prosota_selected_project'

export function ProjectProvider({ children, userId, orgId }: {
  children: React.ReactNode; userId: string; orgId: string
}) {
  const [selectedProject, setSelectedProject] = useState<Project | null>(() => {
    savePreference('prosota_maritime_selected_project', null)
    savePreference('prosota_maritime_delivery_v1', null)
    const stored = readPreference(STORAGE_KEY)
    if (!stored) return null
    try {
      const { owner, project } = JSON.parse(stored)
      // Older unscoped selections also return to the picker once. Never
      // mount a previous account's workspace while switching accounts.
      if (owner === userId && project?.org_id === orgId && typeof project.id === 'string'
        && project.id && typeof project.name === 'string' && project.workspace !== 'maritime') {
        return project
      }
    } catch { /* A malformed tab preference cannot block sign-in. */ }
    savePreference(STORAGE_KEY, null)
    return null
  })

  useLayoutEffect(() => { undoHistory.setScope(selectedProject?.id ?? '') }, [selectedProject?.id])

  const selectProject = (project: Project) => {
    setSelectedProject(project)
    savePreference(STORAGE_KEY, JSON.stringify({ owner: userId, project }))
  }

  const clearProject = () => {
    setSelectedProject(null)
    savePreference(STORAGE_KEY, null)
  }

  return (
    <ProjectContext.Provider value={{ selectedProject, selectProject, clearProject }}>
      {children}
    </ProjectContext.Provider>
  )
}

export function useProject() {
  const ctx = useContext(ProjectContext)
  if (!ctx) throw new Error('useProject must be used within ProjectProvider')
  return ctx
}
