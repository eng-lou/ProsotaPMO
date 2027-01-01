import { formatDateTime } from './dateTime'
import type { PrintResourceGroup } from './ResourceTrackingPrintView'
import type { ResourcesPrintTable } from './resourcesLayout'
import type { Resource } from './types'
import { eachDate, sumTrackingMetric, usageUnitFactor, type UsageProfileSeries, type useResourcesTabData } from './useResourcesTabData'

type ReportData = Pick<ReturnType<typeof useResourcesTabData>, 'buckets' | 'assignmentsByResource' | 'spreadByResource'>

// Only used by print and Excel. Reading a sparse spread by date avoids
// formatting and looking up every calendar day for every assignment.
export function resourceTrackingReport(
  tables: Set<ResourcesPrintTable>, resources: Resource[], data: ReportData,
  selectedActivities: Set<string>, collapsedResources: Set<string>,
  unit: 'hours' | 'days' | 'cost', figures: Pick<UsageProfileSeries, 'actualByAssignment' | 'evByAssignment'>,
): PrintResourceGroup[] {
  if (!tables.has('tracking')) return []
  const groups: PrintResourceGroup[] = []
  const daysByBucket = data.buckets.map(bucket => eachDate(bucket.start, bucket.end))
  for (const resource of resources) {
    const all = data.assignmentsByResource.get(resource.id) ?? []
    const scoped = selectedActivities.size ? all.filter(row => selectedActivities.has(row.activity.id)) : all
    if (!scoped.length) continue
    const factor = usageUnitFactor(resource, unit)
    const spread = data.spreadByResource.get(resource.id)
    const capacityByDate = new Map(spread?.days.map(day => [day.date, Number(day.capacity)]))
    const byDate = new Map<string, Map<string, number>>()
    for (const cell of spread?.cells ?? []) {
      let hours = byDate.get(cell.date)
      if (!hours) byDate.set(cell.date, hours = new Map())
      // Same last-write rule as indexSpread, including explicit zero overrides.
      hours.set(cell.assignment_id, Number(cell.hours))
    }
    const byAssignment = new Map<string, number[]>()
    const capacity = daysByBucket.map((days, i) => {
      let total = 0
      for (const date of days) {
        total += (capacityByDate.get(date) ?? 0) * factor
        const cells = byDate.get(date)
        if (!cells) continue
        for (const [id, hours] of cells) {
          let row = byAssignment.get(id)
          if (!row) byAssignment.set(id, row = new Array(daysByBucket.length).fill(0))
          row[i] += hours
        }
      }
      return total
    })
    const budget = data.buckets.map(() => 0)
    const actual = sumTrackingMetric(scoped, figures.actualByAssignment, data.buckets.length)
    const earned = sumTrackingMetric(scoped, figures.evByAssignment, data.buckets.length)
    const rows: PrintResourceGroup['rows'] = []
    const collapsed = collapsedResources.has(resource.id)
    for (const { assignment, activity } of scoped) {
      const hours = byAssignment.get(assignment.id)
      // Sum in the original row order. Collapse hides the children but
      // never removes their values from the resource header.
      const bucketHours = data.buckets.map((_, i) => {
        const value = (hours?.[i] ?? 0) * factor
        budget[i] += value
        return value
      })
      if (!collapsed) rows.push({
        code: activity.code, name: activity.task_name,
        start: activity.start ? formatDateTime(activity.start, false) : null,
        finish: activity.finish ? formatDateTime(activity.finish, false) : null,
        bucketHours,
        actual: figures.actualByAssignment.get(assignment.id) ?? data.buckets.map(() => null),
        earned: figures.evByAssignment.get(assignment.id) ?? data.buckets.map(() => null),
      })
    }
    groups.push({ resourceName: resource.name, capacity, bucketHours: budget, actual, earned, rows })
  }
  return groups
}
