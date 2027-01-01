import { profileElapsedTotal } from './profileElapsedTotal'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { api } from '@/lib/api'
import { toDateOnly, type ResourceSpread } from '@/lib/resourceAssignmentSpread'
import { computePeriodBuckets, type GanttZoom } from './ganttZoom'
import type { Activity, ActualsHistoryItem, Resource, ResourceAssignment } from './types'

export interface AssignmentRow {
  assignment: ResourceAssignment
  activity: Activity
}

// Each assignment used to contribute two arguments to Math.min/max.
// Walk the existing groups in place so even very large imports fit.
export function assignmentDateRange(groups: Map<string, AssignmentRow[]>, now = new Date()) {
  let first = Infinity, last = -Infinity
  for (const rows of groups.values()) {
    for (const { activity } of rows) {
      const start = activity.start ? Date.parse(activity.start) : NaN
      const finish = activity.finish ? Date.parse(activity.finish) : NaN
      if (start < first) first = start
      if (start > last) last = start
      if (finish < first) first = finish
      if (finish > last) last = finish
    }
  }
  if (first === Infinity) {
    const end = new Date(now)
    end.setDate(end.getDate() + 30)
    return { start: now, end }
  }
  const start = new Date(first), end = new Date(last)
  start.setDate(start.getDate() - 7)
  end.setDate(end.getDate() + 7)
  return { start, end }
}

// Shared across Resource Tracking, Resource Usage Profile, and Print/Export
// (2026-07-08, per Maro: "full interactivity" + a unified Page Setup/Print/
// Export spanning all three tables) — one fetch per resource instead of each
// widget independently re-fetching the same spread data, and one shared
// zoom/date-range/selection so all three stay in sync.
export function useResourcesTabData(
  resources: Resource[], resourceAssignments: ResourceAssignment[], activities: Activity[],
  selectedResourceIds: Set<string>, zoom: GanttZoom, rangeStartOverride: Date | null, rangeEndOverride: Date | null, enabled = true,
) {
  const [spreadByResource, setSpreadByResource] = useState<Map<string, ResourceSpread>>(new Map())
  const [loading, setLoading] = useState(true)
  const [spreadFetchError, setSpreadFetchError] = useState<string | null>(null)

  const activitiesById = useMemo(() => enabled ? new Map(activities.map(a => [a.id, a])) : new Map<string, Activity>(), [enabled, activities])
  const assignedResourceIds = useMemo(() => enabled ? new Set(resourceAssignments.map(a => a.resource_id)) : new Set<string>(), [enabled, resourceAssignments])

  const trackedResources = useMemo(
    () => enabled ? resources.filter(r =>
      (r.resource_type === 'labour' || r.resource_type === 'equipment' || r.resource_type === 'crew')
      && assignedResourceIds.has(r.id)
      && (selectedResourceIds.size === 0 || selectedResourceIds.has(r.id))
    ) : [],
    [enabled, resources, assignedResourceIds, selectedResourceIds]
  )

  // Base grouping only (no sort/filter) — Resource Tracking applies its own
  // sort on top of this; Profile just sums it as-is.
  const assignmentsByResource = useMemo(() => {
    const map = new Map<string, AssignmentRow[]>()
    if (!enabled) return map
    for (const assignment of resourceAssignments) {
      const activity = activitiesById.get(assignment.activity_id)
      if (!activity || activity.start == null || activity.finish == null) continue
      const list = map.get(assignment.resource_id) ?? []
      list.push({ assignment, activity })
      map.set(assignment.resource_id, list)
    }
    for (const rows of map.values()) {
      rows.sort((a, b) => (a.activity.start ?? '').localeCompare(b.activity.start ?? ''))
    }
    return map
  }, [enabled, resourceAssignments, activitiesById])

  const autoRange = useMemo(() => assignmentDateRange(assignmentsByResource), [assignmentsByResource])

  const rangeStart = rangeStartOverride ?? autoRange.start
  const rangeEnd = rangeEndOverride ?? autoRange.end

  const buckets = useMemo(() => computePeriodBuckets(rangeStart, rangeEnd, zoom), [rangeStart, rangeEnd, zoom])

  // A changed duration/utilisation inside the same overall range must invalidate
  // demand too. The stable key avoids refetching for names or selection changes.
  const demandRevision = useMemo(() => enabled ? JSON.stringify([
    trackedResources.map(r => [r.id, r.calendar_id, r.max_hours_per_day]),
    [...assignmentsByResource.values()].flat().map(({ assignment: a, activity: t }) =>
      [a.id, a.resource_id, a.utilisation_pct, t.start, t.finish, t.calendar_id]),
  ]) : '', [enabled, trackedResources, assignmentsByResource])
  useEffect(() => {
    if (!enabled) return
    const controller = new AbortController()
    let cancelled = false
    async function load() {
      if (trackedResources.length === 0) {
        setSpreadByResource(new Map())
        setSpreadFetchError(null)
        setLoading(false)
        return
      }
      setLoading(true)
      // One POST for every tracked resource, not one GET per resource
      // (2026-07-17 perf fix, per a real perf audit — a 22-resource tab load
      // was firing 22 separate requests, each independently rebuilding the
      // exact same project-wide calendar lookup server-side; see
      // app/services/resource_assignment_spread.py:get_spreads_for_resources).
      // A resource_id the backend can't serve (deleted mid-regeneration, not
      // time-based) is silently absent from the response `spreads` object
      // rather than failing the request — same "isolate the bad entry, don't
      // sink the whole batch" reasoning the old per-resource
      // Promise.allSettled had, just enforced server-side now instead of via
      // N independent HTTP failures.
      try {
        const { data } = await api.post<{ spreads: Record<string, ResourceSpread> }>(
          '/api/v1/resource-assignment-spreads/bulk-fetch',
          { sparse: true, resource_ids: trackedResources.map(r => r.id), start: toDateOnly(rangeStart), end: toDateOnly(rangeEnd) },
          { signal: controller.signal },
        )
        if (!cancelled) {
          const entries = Object.entries(data.spreads)
          const failedCount = trackedResources.length - entries.length
          // Merge into the existing map, don't replace it (2026-07-14 fix, per
          // Maro: "unchecked it shows no values... if checked, it shows them"
          // — checking a resource narrows trackedResources down to just that
          // one, this effect refetches only it, and a wholesale replace here
          // wiped out every other already-fetched resource's data from the
          // map. Unchecking widened trackedResources back out, but until
          // *that* refetch finished, spreadByResource only had the single
          // checked resource's entry — every other (correctly loaded a moment
          // earlier) resource rendered blank in the meantime, with no error,
          // because nothing actually failed — its data was just discarded for
          // no reason. Merging means a fetch for a narrower resource set can
          // only ever add/update entries, never destroy previously-fetched
          // ones still sitting in the map for resources outside this batch.
          setSpreadByResource(prev => new Map([...prev, ...entries]))
          setSpreadFetchError(failedCount > 0 ? `Failed to load resource tracking data for ${failedCount} of ${trackedResources.length} resource(s)` : null)
        }
      } catch {
        if (!cancelled) setSpreadFetchError(`Failed to load resource tracking data for ${trackedResources.length} resource(s)`)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => { cancelled = true; controller.abort() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, demandRevision, toDateOnly(rangeStart), toDateOnly(rangeEnd)])

  const refetchResource = useCallback(async (resourceId: string) => {
    const { data } = await api.get<ResourceSpread>('/api/v1/resource-assignment-spreads/', {
      params: { resource_id: resourceId, start: toDateOnly(rangeStart), end: toDateOnly(rangeEnd) },
    })
    setSpreadByResource(prev => new Map(prev).set(resourceId, data))
  }, [rangeStart, rangeEnd])

  // Memoized (2026-07-17 perf fix, per a real perf audit) — this used to be
  // a plain object literal, a brand new reference every render regardless
  // of whether any of its fields actually changed. Every caller's own
  // useMemo keyed on this whole object
  // was silently defeated by that — recomputing on every Scheduling.tsx
  // render, not just when resource data itself changed.
  return useMemo(() => ({
    trackedResources, assignmentsByResource, rangeStart, rangeEnd, buckets,
    spreadByResource, loading, spreadFetchError, refetchResource,
  }), [trackedResources, assignmentsByResource, rangeStart, rangeEnd, buckets, spreadByResource, loading, spreadFetchError, refetchResource])
}

type SpreadIndex = { hoursByAssignmentDate: Map<string, { hours: number; isOverride: boolean }>; capacityByDate: Map<string, number> }
const spreadIndices = new WeakMap<ResourceSpread, SpreadIndex>()
export function indexSpread(spread: ResourceSpread | undefined) {
  const cached = spread && spreadIndices.get(spread)
  if (cached) return cached
  const hoursByAssignmentDate = new Map<string, { hours: number; isOverride: boolean }>()
  const capacityByDate = new Map<string, number>()
  if (!spread) return { hoursByAssignmentDate, capacityByDate }
  for (const cell of spread.cells) {
    hoursByAssignmentDate.set(`${cell.assignment_id}:${cell.date}`, { hours: Number(cell.hours), isOverride: cell.is_override })
  }
  for (const day of spread.days) {
    capacityByDate.set(day.date, Number(day.capacity))
  }
  const result = { hoursByAssignmentDate, capacityByDate }
  spreadIndices.set(spread, result)
  return result
}

export function eachDate(start: Date, end: Date): string[] {
  const dates: string[] = []
  const cur = new Date(start)
  while (cur < end) {
    dates.push(toDateOnly(cur))
    cur.setDate(cur.getDate() + 1)
  }
  return dates
}

// Same conversion basis as ResourceTrackingWidget's own toDisplay (2026-07-10,
// per Maro: "show as costs... assuming cost per resources are populated") —
// each resource's own max_hours_per_day/rate, not a calendar, so Hours/Days/
// Cost stay arithmetically consistent with each other and with the spread's
// own demand basis. Applied per-resource *before* summing into a shared bar,
// since Profile aggregates across resources that can have different rates.
export function usageUnitFactor(resource: Resource, unit: 'hours' | 'days' | 'cost'): number {
  const maxHoursPerDay = Number(resource.max_hours_per_day) || 8
  if (unit === 'days') return 1 / maxHoursPerDay
  if (unit === 'cost') return Number(resource.rate) / maxHoursPerDay
  return 1
}

// Resource Usage Profile's bar/limit data — shared by the screen widget and
// its print view so the "has actuals -> green, overallocated -> red"
// colouring logic can't drift between the two (2026-07-08, per Maro).
type DemandBucket = { start: Date; end: Date; label: string }
const bucketDateIndices = new WeakMap<DemandBucket[], Map<string, number[]>>()
function aggregateDemand(resources: Resource[], assignments: Map<string, AssignmentRow[]>, buckets: DemandBucket[],
  spreads: Map<string, ResourceSpread>, selected: Set<string>, unit: 'hours' | 'days' | 'cost', dataDate: Date | null) {
  let byDate = bucketDateIndices.get(buckets)
  if (!byDate) {
    byDate = new Map()
    buckets.forEach((bucket, i) => {
      for (const day of eachDate(bucket.start, bucket.end)) {
        const indices = byDate!.get(day) ?? []
        indices.push(i); byDate!.set(day, indices)
      }
    })
    bucketDateIndices.set(buckets, byDate)
  }
  const bars = buckets.map(() => 0), actualFlags = buckets.map(() => false), capacityByBucket = buckets.map(() => 0)
  for (const resource of resources) {
    const spread = spreads.get(resource.id)
    if (!spread) continue
    const factor = usageUnitFactor(resource, unit)
    const rows = new Map<string, AssignmentRow[]>()
    for (const row of assignments.get(resource.id) ?? []) {
      if (selected.size && !selected.has(row.activity.id)) continue
      const list = rows.get(row.assignment.id) ?? []; list.push(row); rows.set(row.assignment.id, list)
    }
    for (const day of spread.days) for (const i of byDate.get(day.date) ?? []) {
      capacityByBucket[i] += Number(day.capacity) * factor
    }
    // Visit actual demand once, instead of every programme day for every row.
    for (const cell of spread.cells) {
      const hours = Number(cell.hours)
      if (!(hours > 0)) continue
      const matched = rows.get(cell.assignment_id)
      if (!matched) continue
      for (const i of byDate.get(cell.date) ?? []) for (const row of matched) {
        bars[i] += hours * factor
        if (row.activity.ac !== null && (!dataDate || buckets[i].start <= dataDate)) actualFlags[i] = true
      }
    }
  }
  return { bars, actualFlags, capacityByBucket }
}

export function computeUsageProfileBars(
  trackedResources: Resource[], assignmentsByResource: Map<string, AssignmentRow[]>,
  buckets: { start: Date; end: Date; label: string }[], spreadByResource: Map<string, ResourceSpread>,
  selectedActivityIds: Set<string>, unit: 'hours' | 'days' | 'cost' = 'hours',
  // The schedule's own data date (2026-09-08, per Maro: "now i can see the
  // actuals in green but not the yellow budget figures anymore" — every
  // bar was green because `row.activity.ac` is a single cumulative "has
  // this activity EVER recorded any actuals" figure, not time-phased per
  // period; once an activity had any actuals at all, every bucket it
  // touched — including ones years in the future — read as green with no
  // way to tell them apart). A bucket only counts as "has actuals" when
  // it's actually elapsed relative to the data date; a bucket entirely
  // beyond it shows budgeted (yellow) regardless of the activity's overall
  // actuals, since nothing there could genuinely have been spent yet. Optional
  // (null skips this check entirely, same as before) since not every caller
  // necessarily has a data date to hand.
  dataDate: Date | null = null,
): { barValues: number[]; hasActuals: boolean[]; limitValue: number } {
  // 2026-07-17 perf fix: this used to build `scopedRows` (every tracked
  // resource's assignment rows, filtered by selectedActivityIds) and then,
  // for every row of every resource, re-scan that whole array with
  // `.includes()` — O(total_assignments²) across the tab. The filter
  // predicate needs nothing but the row itself, so it applies directly per
  // row below with an O(1) Set.has(), no membership scan at all. Also folds
  // what used to be a second, separate maxCapacity pass (which rebuilt each
  // resource's capacityByDate map from scratch, per bucket, throwing away
  // the identical map indexSpread had already built moments earlier in the
  // bars pass) into this same single per-resource loop, reusing indexSpread's
  // own capacityByDate directly instead of rebuilding it.
  const { bars, actualFlags, capacityByBucket } = aggregateDemand(
    trackedResources, assignmentsByResource, buckets, spreadByResource, selectedActivityIds, unit, dataDate,
  )
  const maxCapacity = capacityByBucket.reduce((max, c) => Math.max(max, c), 0)
  return { barValues: bars, hasActuals: actualFlags, limitValue: maxCapacity }
}

export interface UsageProfileSeries {
  actualByAssignment: Map<string, (number | null)[]>
  evByAssignment: Map<string, (number | null)[]>
  estimatedPhasing: boolean
  budgetValues: number[]
  actualValues: (number | null)[]
  evValues: (number | null)[]
  limitValue: number
}

// Add rows in assignment order, reading the map only once per row.
// Preserve the difference between zero recorded and nothing recorded.
export function sumTrackingMetric(rows: AssignmentRow[], figures: Map<string, (number | null)[]>, count: number) {
  const totals: (number | null)[] = new Array(count).fill(null)
  for (const { assignment } of rows) {
    const values = figures.get(assignment.id)
    if (!values) continue
    for (let i = 0; i < count; ++i) {
      const value = values[i]
      if (value != null) totals[i] = (totals[i] ?? 0) + value
    }
  }
  return totals
}

// Converts a £ figure to the resource's day-rate-based hours/days
// equivalent — the exact same "cost / day-rate = days, x max_hours_per_day
// = hours" conversion ResourceAssignments.tsx's own Actual Hours/Days
// toggle already uses (actualsFromCost/actualsToCost), reused here rather
// than re-derived slightly differently (2026-09-08, per Maro correcting a
// real wrong claim that no hours/days actuals conversion exists in this
// app at all — it does, just always backed by the one cumulative £ figure,
// never a separately time-phased hours record).
function costToUnit(cost: number, resource: Resource, unit: 'hours' | 'days' | 'cost'): number {
  if (unit === 'cost') return cost
  const rate = Number(resource.rate)
  if (!rate) return 0
  const days = cost / rate
  return unit === 'days' ? days : days * (Number(resource.max_hours_per_day) || 8)
}

// Budget follows assignment demand. Recorded history stays at its reporting dates.
// With only a cumulative total, estimate elapsed-time phasing over actual work
// dates and label it as reconstructed in both the screen and printed profile.
export function computeUsageProfileSeries(
  trackedResources: Resource[], assignmentsByResource: Map<string, AssignmentRow[]>,
  buckets: { start: Date; end: Date; label: string }[], spreadByResource: Map<string, ResourceSpread>,
  selectedActivityIds: Set<string>, unit: 'hours' | 'days' | 'cost', dataDate: Date,
  history: ActualsHistoryItem[],
): UsageProfileSeries {
  const actualByAssignment = new Map<string, (number | null)[]>()
  const evByAssignment = new Map<string, (number | null)[]>()
  let estimatedPhasing = false
  const budgetValues = buckets.map(() => 0)
  const capacityByBucket = buckets.map(() => 0)
  const actualValues: (number | null)[] = buckets.map(() => null)
  const evValues: (number | null)[] = buckets.map(() => null)

  if (!trackedResources.length) {
    return { actualByAssignment, evByAssignment, budgetValues, actualValues, evValues, estimatedPhasing, limitValue: 0 }
  }
  const demand = aggregateDemand(trackedResources, assignmentsByResource, buckets, spreadByResource, selectedActivityIds, unit, dataDate)
  demand.bars.forEach((value, i) => { budgetValues[i] = value; capacityByBucket[i] = demand.capacityByBucket[i] })

  // One (activity, its resource) pair per activity, first-seen across the
  // tracked resources — matches the "one time-based resource" convention
  // above; avoids double-counting an activity's own actual/EV if it
  // somehow had more than one time-based assignment.
  const seenActivityIds = new Set<string>()
  const activityRows: { activity: AssignmentRow['activity']; resource: Resource; assignmentId: string }[] = []
  for (const resource of trackedResources) {
    const rows = (assignmentsByResource.get(resource.id) ?? [])
      .filter(row => selectedActivityIds.size === 0 || selectedActivityIds.has(row.activity.id))
    for (const row of rows) {
      if (seenActivityIds.has(row.activity.id)) continue
      seenActivityIds.add(row.activity.id)
      activityRows.push({ activity: row.activity, resource, assignmentId: row.assignment.id })
    }
  }

  type HistoryPoint = { time: number; ac: number; ev: number | null }
  const historyByActivity = new Map<string, HistoryPoint[]>()
  for (const item of history) {
    const list = historyByActivity.get(item.linked_activity_id) ?? []
    list.push({ time: new Date(item.baseline_date).getTime(), ac: Number(item.ac), ev: item.ev !== null ? Number(item.ev) : null })
    historyByActivity.set(item.linked_activity_id, list)
  }
  for (const list of historyByActivity.values()) list.sort((a, b) => a.time - b.time)

  const dataDateTime = dataDate.getTime()

  for (const { activity, resource, assignmentId } of activityRows) {
    const rowActual: (number | null)[] = buckets.map(() => null)
    const rowEv: (number | null)[] = buckets.map(() => null)
    const phaseActivity = (actualValues: (number | null)[], evValues: (number | null)[]) => {
      const points = (historyByActivity.get(activity.id) ?? []).filter(p => p.time <= dataDateTime)
      if (points.length === 0) {
        const start = activity.actual_start ?? activity.start
        const finish = activity.actual_finish ?? (activity.status === 'completed' ? activity.finish : dataDate.toISOString())
        if (!start || !finish) return
        for (const [raw, values] of [[activity.ac, actualValues], [activity.ev, evValues]] as const) {
          if (raw == null) continue
          const phased = profileElapsedTotal(Number(raw), new Date(start), new Date(finish), dataDate, buckets)
          phased.forEach((value, i) => {
            if (value === null) return
            values[i] = (values[i] ?? 0) + costToUnit(value, resource, unit)
            if (value !== 0) estimatedPhasing = true
          })
        }
        return
      }

      const live: HistoryPoint | null = activity.ac != null || activity.ev != null
        ? { time: dataDateTime, ac: activity.ac != null ? Number(activity.ac) : points[points.length - 1].ac, ev: activity.ev !== null ? Number(activity.ev) : null }
        : null
      const allPoints = live ? [...points, live] : points
      if (allPoints.length === 0) return

      for (const [field, values] of [['ac', actualValues], ['ev', evValues]] as const) {
        const metricPoints = allPoints.filter(point => point[field] !== null)
        if (!metricPoints.length) continue
        const first = metricPoints[0]
        const firstValue = first[field]!
        const start = activity.actual_start ?? activity.start
        const completedFinish = activity.actual_finish ?? (activity.status === 'completed' ? activity.finish : null)
        const initialEnd = Math.min(first.time, completedFinish ? new Date(completedFinish).getTime() : first.time)
        // The first snapshot is cumulative, not a transaction dated that day.
        // Reconstruct only that opening balance; later captured deltas keep
        // their reporting dates, including late costs after physical completion.
        const initial = start
          ? profileElapsedTotal(firstValue, new Date(start), new Date(initialEnd), dataDate, buckets)
          : buckets.map(bucket => bucket.start.getTime() <= first.time && first.time < bucket.end.getTime() ? firstValue : null)
        initial.forEach((value, i) => {
          if (value === null) return
          values[i] = (values[i] ?? 0) + costToUnit(value, resource, unit)
          if (value !== 0) estimatedPhasing = true
        })
        for (let j = 1; j < metricPoints.length; j++) {
          const point = metricPoints[j]
          const delta = point[field]! - metricPoints[j - 1][field]!
          const index = buckets.findIndex(bucket => bucket.start.getTime() <= point.time && point.time < bucket.end.getTime())
          if (index >= 0) values[index] = (values[index] ?? 0) + costToUnit(delta, resource, unit)
        }
      }
    }
    phaseActivity(rowActual, rowEv)
    actualByAssignment.set(assignmentId, rowActual)
    evByAssignment.set(assignmentId, rowEv)
    rowActual.forEach((v, i) => { if (v !== null) actualValues[i] = (actualValues[i] ?? 0) + v })
    rowEv.forEach((v, i) => { if (v !== null) evValues[i] = (evValues[i] ?? 0) + v })
  }

  return { actualByAssignment, evByAssignment, budgetValues, actualValues, evValues, estimatedPhasing, limitValue: capacityByBucket.reduce((m, c) => Math.max(m, c), 0) }
}
