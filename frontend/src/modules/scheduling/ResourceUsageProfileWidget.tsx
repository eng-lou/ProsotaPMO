import { OverallocationControl, ResourceSeriesControls, type ResourceSeries } from './resourceSeries'
import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { FONT_FAMILY_CSS } from '@/lib/ganttLayout'
import type { ResourceSpread } from '@/lib/resourceAssignmentSpread'
import { buildCalendarLookup } from './durationDisplay'
import { RESOURCE_CHART_Y_AXIS_WIDTH, type ResourcesLayoutPrefs } from './resourcesLayout'
import { computeUsageProfileSeries, type AssignmentRow, type UsageProfileSeries } from './useResourcesTabData'
import type { ActualsHistoryItem, Calendar, Resource } from './types'

interface Props {
  // Scheduling already calculates these figures for Resource Tracking
  // with the same resource selection, unit, range and data date.
  trackingFigures?: UsageProfileSeries
  showOverallocation: boolean
  onOverallocationChange: (enabled: boolean) => void
  periodWidth: number
  series: ResourceSeries[]
  onSeriesChange: (next: ResourceSeries[]) => void
  calendars: Calendar[]
  trackedResources: Resource[]
  assignmentsByResource: Map<string, AssignmentRow[]>
  buckets: { start: Date; end: Date; label: string }[]
  spreadByResource: Map<string, ResourceSpread>
  loading: boolean
  layoutPrefs: ResourcesLayoutPrefs
  // Hours/Days/Cost (2026-07-10, per Maro) — same shared toggle Resource
  // Tracking already had; Profile previously ignored it entirely and always
  // showed hours.
  unit: 'hours' | 'days' | 'cost'
  selectedResourceIds: Set<string>
  onToggleResourceSelected: (id: string) => void
  selectedActivityIds: Set<string>
  // The schedule's own data date (2026-09-08) — see computeUsageProfileBars'
  // own header for why this widget needs it now: without it, an activity
  // with any actuals recorded at all painted every bucket it touched green,
  // including ones years in the future.
  dataDate: string | null
  // Real captured Cost Baseline history for Actual/EV (2026-09-08, per
  // Maro: "in the past there is budget and actuals and even forecast
  // bars... in future there is budgeted and forecast but no actuals"; the
  // third series became a real Earned Value one on 2026-09-10, per Maro:
  // "its meant to be PV, EV, AC") — see computeUsageProfileSeries' own
  // header for exactly how this turns into per-bucket values.
  actualsHistory: ActualsHistoryItem[]
  // Mirrors Resource Tracking's own tree/timeline divider position
  // (2026-07-09, per Maro) — see the matching prop on ResourceTrackingWidget.
  // Timeline scroll used to be mirrored both ways too; see that widget's
  // own Props header comment for why that was dropped (2026-07-14, per
  // Maro: "just make both independent at this point") — this chart now
  // scrolls entirely on its own.
  leftPaneWidth: number
}

const VISIBLE_COLS_STORAGE_KEY = 'prosota_resource_usage_profile_visible_cols'

type OptionalColKey = 'role' | 'utilisation' | 'calendar' | 'default_units'
const OPTIONAL_COLUMNS: { key: OptionalColKey; label: string }[] = [
  { key: 'role', label: 'Role' },
  { key: 'utilisation', label: 'Utilisation' },
  { key: 'calendar', label: 'Calendar' },
  { key: 'default_units', label: 'Default Units/Time' },
]

function loadVisibleCols(): Set<OptionalColKey> {
  try {
    const raw = localStorage.getItem(VISIBLE_COLS_STORAGE_KEY)
    return raw ? new Set(JSON.parse(raw) as OptionalColKey[]) : new Set(['role', 'utilisation', 'calendar', 'default_units'])
  } catch {
    return new Set(['role', 'utilisation', 'calendar', 'default_units'])
  }
}

const CHART_HEIGHT_MIN = 180
const RESOURCE_ROW_HEIGHT = 26

export const RESOURCE_USAGE_COLORS = {
  budgeted: '#eab308', actual: '#22c55e', ev: '#8b5cf6', overallocated: '#ef4444', limit: '#111827',
}

export function budgetBarBackground(budget: number, limit: number): string {
  if (limit <= 0 || budget <= limit) return RESOURCE_USAGE_COLORS.budgeted
  const boundary = (limit / budget) * 100
  return `linear-gradient(to top, ${RESOURCE_USAGE_COLORS.budgeted} ${boundary}%, ${RESOURCE_USAGE_COLORS.overallocated} ${boundary}%)`
}

// P6's own "Resource Usage Profile" — the resource histogram (Rita Mulcahy
// PMP Exam Prep 11th ed., Ch.6 "Resource Histograms": "a bar chart
// illustrating the number of resources needed per time period... allows a
// project manager to easily see where there is a spike"), 2026-07-07 per
// Maro's own P6 reference screenshot. A bar is green where the contributing
// activity(ies) already have an Actual Cost recorded, yellow (Budgeted)
// otherwise, red if the period is overallocated against the Limit line
// (resource.max_hours_per_day x utilisation, same figure driving Resource
// Tracking's own red flag) — red takes priority over green, since being
// over capacity matters more than progress having been logged.
// memo()'d (2026-07-17, per a perf audit — see GanttChart.tsx's own
// 2026-07-15 precedent) — Scheduling.tsx is one large component managing
// dozens of independent widgets/dialogs; without a memo boundary here, any
// unrelated state change there re-renders this whole widget even when none
// of its own props changed. Safe as a pure bail-out.
function ResourceUsageProfileWidgetImpl({
  calendars, trackedResources, assignmentsByResource, buckets, spreadByResource, loading, layoutPrefs, unit,
  selectedResourceIds, onToggleResourceSelected, selectedActivityIds, dataDate, actualsHistory, trackingFigures,
  leftPaneWidth, series, onSeriesChange, showOverallocation, onOverallocationChange, periodWidth: PERIOD_COL_WIDTH,
}: Props) {
  const calendarLookup = useMemo(() => buildCalendarLookup(calendars), [calendars])
  const [visibleCols, setVisibleCols] = useState<Set<OptionalColKey>>(loadVisibleCols)
  const [columnsMenuOpen, setColumnsMenuOpen] = useState(false)

  // Flexes the chart to use whatever vertical space is left below it in the
  // viewport, instead of a small fixed height (2026-07-09, per Maro: "flex
  // the height of the usage profile to fit the well... it will improve the
  // visibility of the charts").
  const chartWrapRef = useRef<HTMLDivElement>(null)
  const [chartHeight, setChartHeight] = useState(CHART_HEIGHT_MIN)
  useEffect(() => {
    function recalc() {
      if (!chartWrapRef.current) return
      const top = chartWrapRef.current.getBoundingClientRect().top
      const available = window.innerHeight - top - 40
      setChartHeight(Math.max(CHART_HEIGHT_MIN, available))
    }
    recalc()
    window.addEventListener('resize', recalc)
    return () => window.removeEventListener('resize', recalc)
  }, [])

  const chartScrollRef = useRef<HTMLDivElement>(null)
  // A dedicated visible scrollbar strip below the chart, matching
  // ResourceTrackingWidget's own — this chart's native scrollbar isn't
  // reliable enough to depend on alone (thin/OS-dependent rendering,
  // 2026-07-14 per Maro: "where tf is scroller i asked for"), so its own
  // scrollbar stays hidden (rt-hide-scrollbar) in favour of this always-
  // visible strip instead. Local sync only, no cross-widget component —
  // see this widget's own Props header comment for why that was dropped.
  const footerScrollRef = useRef<HTMLDivElement>(null)
  const syncChartScroll = (source: 'chart' | 'footer') => {
    const value = source === 'chart' ? chartScrollRef.current?.scrollLeft : footerScrollRef.current?.scrollLeft
    if (value === undefined) return
    if (chartScrollRef.current && source !== 'chart') chartScrollRef.current.scrollLeft = value
    if (footerScrollRef.current && source !== 'footer') footerScrollRef.current.scrollLeft = value
  }

  // Column virtualization — same rationale and pattern as
  // ResourceTrackingWidget's own (2026-07-14, per Maro: "heavily lagging").
  // Every bar and every x-axis label used to render regardless of zoom
  // level — up to ~1,275 of each at day zoom over a multi-year project.
  // Bars are already position:absolute with an explicit left offset, so
  // skipping the ones outside the visible window needs no spacer elements
  // at all (the container's own width, set explicitly below, keeps the
  // scrollable area correct either way) — simpler than Resource Tracking's
  // table cells, which needed real spacer <td>s to hold column widths.
  // 30, not 10 — widened alongside switching from a per-frame throttle to
  // a debounce below, same reasoning as ResourceTrackingWidget's own.
  const BUCKET_BUFFER = 30
  const [visibleBucketRange, setVisibleBucketRange] = useState<{ start: number; end: number }>({ start: 0, end: Math.min(buckets.length, 40) })

  const recomputeVisibleBucketRange = () => {
    const el = chartScrollRef.current
    if (!el) return
    const firstVisible = Math.floor(el.scrollLeft / PERIOD_COL_WIDTH)
    const lastVisible = Math.ceil((el.scrollLeft + el.clientWidth) / PERIOD_COL_WIDTH)
    const start = Math.max(0, firstVisible - BUCKET_BUFFER)
    const end = Math.min(buckets.length, lastVisible + BUCKET_BUFFER)
    setVisibleBucketRange(prev => (prev.start === start && prev.end === end) ? prev : { start, end })
  }

  useLayoutEffect(() => {
    recomputeVisibleBucketRange()
    syncChartScroll('chart')
    const element = chartScrollRef.current
    if (!element) return
    const observer = new ResizeObserver(() => {
      recomputeVisibleBucketRange()
      syncChartScroll('chart')
    })
    observer.observe(element)
    return () => observer.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buckets, loading, PERIOD_COL_WIDTH])

  // Debounced, not per-frame throttled — see ResourceTrackingWidget's own
  // handleMainScroll for why (2026-07-14, per Maro: "scrolls are
  // unresponsive"). The window stays fixed for the whole duration of an
  // active scroll and only recomputes once scrolling actually pauses.
  const scrollDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const handleChartScroll = () => {
    syncChartScroll('chart')
    if (scrollDebounceRef.current !== null) clearTimeout(scrollDebounceRef.current)
    scrollDebounceRef.current = setTimeout(() => {
      scrollDebounceRef.current = null
      recomputeVisibleBucketRange()
    }, 150)
  }

  useEffect(() => () => {
    if (scrollDebounceRef.current !== null) clearTimeout(scrollDebounceRef.current)
  }, [])

  // Clamped to the CURRENT buckets.length, not just trusted as-is (real bug
  // found 2026-07-17: switching zoom, e.g. Weeks -> Months, swaps in a
  // shorter `buckets` array; useLayoutEffect below corrects
  // visibleBucketRange for it, but only *after* this render already ran
  // once with the stale, longer-array range — indexing buckets[i] for an i
  // that's now out of bounds crashed the whole widget). Clamping here makes
  // every render safe regardless of whether the layout effect has caught up
  // yet, rather than relying on effect timing to prevent an out-of-bounds read.
  const visibleBucketIndices = useMemo(() => {
    const end = Math.min(visibleBucketRange.end, buckets.length)
    const start = Math.min(visibleBucketRange.start, end)
    return Array.from({ length: Math.max(0, end - start) }, (_, k) => start + k)
  }, [visibleBucketRange, buckets.length])

  // Row virtualization for the resource-list table (2026-07-17 perf fix) —
  // same rationale and shape as the column virtualization above: every
  // tracked resource used to render as a real <tr> regardless of scroll
  // position, and a schedule with hundreds of resources made this table
  // itself a real cost. ROW_BUFFER in row units (20 rows x 26px ~= 520px),
  // comparable to BUCKET_BUFFER's own screen-distance buffer above.
  const ROW_BUFFER = 20
  const rowScrollRef = useRef<HTMLDivElement>(null)
  const [visibleRowRange, setVisibleRowRange] = useState<{ start: number; end: number }>({ start: 0, end: Math.min(trackedResources.length, 40) })

  const recomputeVisibleRowRange = () => {
    const el = rowScrollRef.current
    if (!el) return
    const firstVisible = Math.floor(el.scrollTop / RESOURCE_ROW_HEIGHT)
    const lastVisible = Math.ceil((el.scrollTop + el.clientHeight) / RESOURCE_ROW_HEIGHT)
    const start = Math.max(0, firstVisible - ROW_BUFFER)
    const end = Math.min(trackedResources.length, lastVisible + ROW_BUFFER)
    setVisibleRowRange(prev => (prev.start === start && prev.end === end) ? prev : { start, end })
  }

  // useLayoutEffect, not useEffect, so a resource-list change (e.g. a fresh
  // P6 import landing) corrects the window before the browser paints, same
  // reasoning as the column virtualization's own effect above.
  useLayoutEffect(() => {
    recomputeVisibleRowRange()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trackedResources])

  const rowScrollDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const handleRowScroll = () => {
    if (rowScrollDebounceRef.current !== null) clearTimeout(rowScrollDebounceRef.current)
    rowScrollDebounceRef.current = setTimeout(() => {
      rowScrollDebounceRef.current = null
      recomputeVisibleRowRange()
    }, 150)
  }

  useEffect(() => {
    window.addEventListener('resize', recomputeVisibleRowRange)
    return () => window.removeEventListener('resize', recomputeVisibleRowRange)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Clamped to trackedResources.length for the same reason
  // visibleBucketIndices is above — a resource-list change can shrink the
  // list before this render's own layout effect has corrected the range.
  const visibleRowIndices = useMemo(() => {
    const end = Math.min(visibleRowRange.end, trackedResources.length)
    const start = Math.min(visibleRowRange.start, end)
    return Array.from({ length: Math.max(0, end - start) }, (_, k) => start + k)
  }, [visibleRowRange, trackedResources.length])
  const leadingRowSpacerHeight = visibleRowIndices.length ? visibleRowIndices[0] * RESOURCE_ROW_HEIGHT : 0
  const trailingRowSpacerHeight = Math.max(0, trackedResources.length - (visibleRowIndices.length ? visibleRowIndices[visibleRowIndices.length - 1] + 1 : 0)) * RESOURCE_ROW_HEIGHT
  const resourceTableColCount = 2 + (['role', 'utilisation', 'calendar', 'default_units'] as const).filter(k => visibleCols.has(k)).length

  const toggleColumn = (key: OptionalColKey) => {
    setVisibleCols(prev => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      localStorage.setItem(VISIBLE_COLS_STORAGE_KEY, JSON.stringify([...next]))
      return next
    })
  }

  // Falls back to today, never to a disabled check — matches the backend's
  // own canonical scheduling_cpm.py:data_date_for_period fallback exactly
  // ("falls back to today only when a period has never been anchored").
  const resolvedDataDate = useMemo(() => dataDate ? new Date(dataDate) : new Date(), [dataDate])

  // Budget/Actual/EV per bucket — Prosota's own PV/AC/EV triad (2026-09-08,
  // per Maro: "in the past there is budget and actuals and even forecast
  // bars... in future there is budgeted and forecast but no actuals";
  // redone 2026-09-10, per Maro: "its meant to be PV, EV, AC") — shared
  // calc with the print view so the two can't drift apart. See
  // computeUsageProfileSeries' own header for exactly how Actual/EV are
  // derived from actualsHistory.
  const { budgetValues, actualValues, evValues, limitValue, estimatedPhasing } = useMemo(
    () => trackingFigures && !selectedActivityIds.size ? trackingFigures : computeUsageProfileSeries(
      trackedResources, assignmentsByResource, buckets, spreadByResource, selectedActivityIds, unit,
      resolvedDataDate, actualsHistory,
    ),
    [trackingFigures, trackedResources, assignmentsByResource, buckets, spreadByResource, selectedActivityIds, unit, resolvedDataDate, actualsHistory]
  )

  const maxValue = Math.max(
    ...(series.includes('budget') ? budgetValues : []), ...(series.includes('actual') ? actualValues.filter((v): v is number => v !== null) : []),
    ...(series.includes('earned') ? evValues.filter((v): v is number => v !== null) : []), series.includes('budget') ? limitValue : 0, 1,
  ) * 1.1
  const gridlineCount = 4
  const axisLabel = unit === 'cost' ? '£' : unit === 'days' ? 'Days' : 'Hours'
  // Abbreviated (10.2M / 28.7k), not full comma-formatted (10,192,050) —
  // no fixed gutter width comfortably fits a full 8-figure, comma-grouped
  // Cost value at any readable font size (2026-07-14, per Maro: "£10,192,050"
  // overflowing the gutter into the resource table beside it, even after
  // widening RESOURCE_CHART_Y_AXIS_WIDTH once already) — abbreviating
  // scales to any project size without the gutter ever needing to grow
  // again. Full precision is still one hover away via each bar's own title
  // tooltip, unaffected by this — only the axis labels abbreviate.
  const formatAxisValue = (value: number): string => {
    const rounded = Math.round(value)
    const abs = Math.abs(rounded)
    const short = abs >= 1_000_000 ? `${(rounded / 1_000_000).toFixed(1)}M`
      : abs >= 1_000 ? `${(rounded / 1_000).toFixed(1)}k`
      : String(rounded)
    return unit === 'cost' ? `£${short}` : short
  }

  if (trackedResources.length === 0) return null

  return (
    <div className="bg-white dark:bg-prosota-panel border border-gray-200 dark:border-prosota-line rounded-lg p-5 mb-4 no-print [color-scheme:light] dark:[color-scheme:dark] [--resource-limit-color:#111827] dark:[--resource-limit-color:#E6EDF7]">
{estimatedPhasing && series.some(s => s !== 'budget') && <p className="text-xs text-gray-500 dark:text-prosota-muted mb-2">Opening AC/EV totals are estimated across elapsed calendar time; later captured changes retain their reporting dates. Hours/days are cost-derived equivalents, not recorded timesheets.</p>}
      <div className="flex items-center gap-2 mb-3 flex-wrap">
        <div className="font-bold text-sm dark:text-prosota-paper">Resource Usage Profile</div>
        <div className="text-xs text-gray-400 dark:text-prosota-muted">Selected {unit} per period vs capacity (Limit)</div>
        <ResourceSeriesControls selected={series} onChange={onSeriesChange} />
        <OverallocationControl enabled={showOverallocation} onChange={onOverallocationChange} />
        <div className="relative ml-auto">
          <button
            onClick={() => setColumnsMenuOpen(o => !o)}
            className={`text-xs px-2 py-1 rounded border ${columnsMenuOpen ? 'bg-gray-900 text-white border-gray-900' : 'bg-white dark:bg-prosota-panel text-gray-600 dark:text-prosota-muted border-gray-300 dark:border-prosota-line hover:bg-gray-50 dark:hover:bg-prosota-panel2'}`}
          >
            ☰ Columns
          </button>
          {columnsMenuOpen && (
            <div className="absolute right-0 top-full mt-1 bg-white dark:bg-prosota-panel border border-gray-200 dark:border-prosota-line rounded shadow-lg p-2 z-30 text-xs w-44">
              {OPTIONAL_COLUMNS.map(c => (
                <label key={c.key} className="flex items-center gap-1.5 py-0.5 text-gray-600 dark:text-prosota-muted">
                  <input type="checkbox" checked={visibleCols.has(c.key)} onChange={() => toggleColumn(c.key)} />
                  {c.label}
                </label>
              ))}
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <div className="text-xs text-gray-400 dark:text-prosota-muted p-4">Loading resource usage profile…</div>
      ) : (
        <div className="border border-gray-200 dark:border-prosota-line rounded overflow-hidden text-xs" style={{ fontFamily: FONT_FAMILY_CSS[layoutPrefs.fontFamily], fontSize: layoutPrefs.fontSize }}>
        <div className="flex">
          <div className="flex-shrink-0 border-r border-gray-200 dark:border-prosota-line flex flex-col" style={{ width: leftPaneWidth - RESOURCE_CHART_Y_AXIS_WIDTH }}>
            {/* Table header sits outside the bounded/scrollable body below,
                roughly matching the legend row's own height on the chart
                side. The body itself is capped to chartHeight and scrolls
                independently if there are more resources than fit — before
                this fix the table grew to its full natural height (one row
                per resource) with no bound at all, while the chart's own
                bars area was sized to the viewport via chartHeight
                independently of how many rows the table actually had,
                leaving a tall blank gap under the chart whenever the table
                ended up taller (2026-07-14, per Maro: "the chart and table
                are not aligned"). Both sides now share the same height. */}
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-50 dark:bg-prosota-panel2 text-left text-gray-500 dark:text-prosota-muted">
                  <th className="px-1.5 py-1.5 border-b border-gray-200 dark:border-prosota-line" />
                  <th className="px-2 py-1.5 border-b border-gray-200 dark:border-prosota-line">Resource</th>
                  {visibleCols.has('role') && <th className="px-2 py-1.5 border-b border-gray-200 dark:border-prosota-line">Role</th>}
                  {visibleCols.has('utilisation') && <th className="px-2 py-1.5 border-b border-gray-200 dark:border-prosota-line text-right">Utilisation</th>}
                  {visibleCols.has('calendar') && <th className="px-2 py-1.5 border-b border-gray-200 dark:border-prosota-line">Calendar</th>}
                  {visibleCols.has('default_units') && <th className="px-2 py-1.5 border-b border-gray-200 dark:border-prosota-line text-right">Default Units/Time</th>}
                </tr>
              </thead>
            </table>
            <div ref={rowScrollRef} onScroll={handleRowScroll} className="overflow-y-auto rt-hide-scrollbar" style={{ maxHeight: chartHeight }}>
              <table className="w-full border-collapse">
                <tbody>
                  {leadingRowSpacerHeight > 0 && <tr><td colSpan={resourceTableColCount} style={{ height: leadingRowSpacerHeight, padding: 0, border: 'none' }} /></tr>}
                  {visibleRowIndices.map(idx => {
                    const resource = trackedResources[idx]
                    const rows = assignmentsByResource.get(resource.id) ?? []
                    const utilisations = rows.map(r => r.assignment.utilisation_pct !== null ? Number(r.assignment.utilisation_pct) : null).filter((v): v is number => v !== null)
                    const avgUtilisation = utilisations.length ? Math.round(utilisations.reduce((a, b) => a + b, 0) / utilisations.length) : null
                    return (
                      <tr key={resource.id} className="hover:bg-gray-50 dark:hover:bg-prosota-panel2" style={{ height: RESOURCE_ROW_HEIGHT }}>
                        <td className="px-1.5 border-b border-gray-100 dark:border-prosota-line">
                          <input type="checkbox" checked={selectedResourceIds.has(resource.id)} onChange={() => onToggleResourceSelected(resource.id)} />
                        </td>
                        <td className="px-2 py-1 border-b border-gray-100 dark:border-prosota-line font-medium text-gray-700 dark:text-prosota-muted">{resource.name}</td>
                        {visibleCols.has('role') && <td className="px-2 py-1 border-b border-gray-100 dark:border-prosota-line text-gray-500 dark:text-prosota-muted">{resource.role ?? '—'}</td>}
                        {visibleCols.has('utilisation') && <td className="px-2 py-1 border-b border-gray-100 dark:border-prosota-line text-right text-gray-500 dark:text-prosota-muted">{avgUtilisation !== null ? `${avgUtilisation}%` : '—'}</td>}
                        {visibleCols.has('calendar') && (
                          <td className="px-2 py-1 border-b border-gray-100 dark:border-prosota-line text-gray-500 dark:text-prosota-muted">
                            {resource.calendar_id ? (calendarLookup.byId.get(resource.calendar_id)?.name ?? '—') : '—'}
                          </td>
                        )}
                        {visibleCols.has('default_units') && <td className="px-2 py-1 border-b border-gray-100 dark:border-prosota-line text-right text-gray-500 dark:text-prosota-muted">{resource.max_hours_per_day}h/d</td>}
                      </tr>
                    )
                  })}
                  {trailingRowSpacerHeight > 0 && <tr><td colSpan={resourceTableColCount} style={{ height: trailingRowSpacerHeight, padding: 0, border: 'none' }} /></tr>}
                </tbody>
              </table>
            </div>
          </div>

          {/* Allow the chart to shrink to the viewport, so its contents scroll
              instead of stretching this flex item beyond the visible panel. */}
          <div ref={chartWrapRef} className="min-w-0 flex-1 flex flex-col">
            <div className="flex items-center gap-3 mb-2 px-3 pt-3 text-gray-500 dark:text-prosota-muted">
              {series.includes('budget') && <span className="inline-flex items-center gap-1"><span className="inline-block w-3 h-3 rounded-sm" style={{ backgroundColor: RESOURCE_USAGE_COLORS.budgeted }} />Budgeted</span>}
              {series.includes('actual') && <span className="inline-flex items-center gap-1"><span className="inline-block w-3 h-3 rounded-sm" style={{ backgroundColor: RESOURCE_USAGE_COLORS.actual }} />Actual</span>}
              {series.includes('earned') && <span className="inline-flex items-center gap-1"><span className="inline-block w-3 h-3 rounded-sm" style={{ backgroundColor: RESOURCE_USAGE_COLORS.ev }} />Earned Value</span>}
              {showOverallocation && series.includes('budget') && <span className="inline-flex items-center gap-1"><span className="inline-block w-3 h-3 rounded-sm" style={{ backgroundColor: RESOURCE_USAGE_COLORS.overallocated }} />Overallocated</span>}
              {series.includes('budget') && <span className="inline-flex items-center gap-1"><span className="inline-block w-3 h-0.5 bg-gray-900 dark:bg-prosota-paper" />Limit</span>}
            </div>
            {/* mt-2 — the topmost y-axis gridline label sits at
                bottom:chartHeight with a -translate-y-1/2 (2026-07-14, per
                Maro: "some legend and text overlap") — that shift pushes it
                partway above this row's own top edge, colliding with the
                legend row directly above; a little breathing room here
                keeps it clear regardless of exact font size/line height. */}
            <div className="min-w-0 flex flex-1 mt-2">
              {/* Y-axis gutter — fixed, doesn't scroll with the chart, mirrors
                  the x-axis's own period labels below (2026-07-09, per Maro:
                  "add y axis fields, e.g in x axis you have the time
                  periods"). Resource Tracking reserves an identical blank
                  column so both tables' period columns still line up despite
                  this extra width on Profile's side only. */}
              <div className="flex-shrink-0 flex" style={{ width: RESOURCE_CHART_Y_AXIS_WIDTH, height: chartHeight }}>
                {/* writing-mode (not transform:rotate) — rotate() doesn't
                    participate in layout, so at larger Layout font sizes the
                    title visually bled upward out of this 14px box into the
                    legend row above (2026-07-10 fix, per Maro: "the y axis
                    details is overlapping with the other chart details").
                    writing-mode lays the text out vertically as a normal
                    box, so it can't overflow its container that way. */}
                <div className="flex items-center justify-center overflow-hidden" style={{ width: 14 }}>
                  <span className="text-gray-500 dark:text-prosota-muted whitespace-nowrap" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>{axisLabel}</span>
                </div>
                <div className="relative flex-1">
                  {Array.from({ length: gridlineCount + 1 }, (_, i) => {
                    const value = (maxValue / gridlineCount) * i
                    const bottom = (value / maxValue) * chartHeight
                    // The topmost label sits at bottom:chartHeight — the
                    // very top edge of this container — so centering it on
                    // that line via -translate-y-1/2 (every other label's
                    // own approach) pushes half its own height *above* the
                    // container, overlapping the legend row directly above
                    // it regardless of any margin added around the
                    // container itself (2026-07-14, per Maro: "some legend
                    // and text overlap... even at different time
                    // intervals"). Top-aligning just this one label instead
                    // of center-aligning it — same convention most chart
                    // libraries use for exactly this reason — keeps it
                    // fully inside the container no matter the font size.
                    const isTopLabel = i === gridlineCount
                    return (
                      <span
                        key={i}
                        className={`absolute right-1 text-gray-400 dark:text-prosota-muted ${isTopLabel ? '' : '-translate-y-1/2'}`}
                        style={isTopLabel ? { top: 0 } : { bottom }}
                      >
                        {formatAxisValue(value)}
                      </span>
                    )
                  })}
                </div>
              </div>
              <div
                ref={chartScrollRef}
                onScroll={handleChartScroll}
                className="min-w-0 flex-1 overflow-x-auto pb-3 rt-hide-scrollbar"
              >
                <div className="relative" style={{ height: chartHeight, width: buckets.length * PERIOD_COL_WIDTH }}>
                  {Array.from({ length: gridlineCount + 1 }, (_, i) => {
                    const value = (maxValue / gridlineCount) * i
                    const bottom = (value / maxValue) * chartHeight
                    return <div key={i} className="absolute left-0 right-0 border-t border-gray-100 dark:border-prosota-line" style={{ bottom }} />
                  })}
                  {series.includes('budget') && limitValue > 0 && (
                    <div
                      className="absolute left-0 right-0"
                      style={{ bottom: (limitValue / maxValue) * chartHeight, height: 2, backgroundColor: 'var(--resource-limit-color)' }}
                      title={`Limit: ${unit === 'cost' ? `£${limitValue.toFixed(0)}` : `${limitValue.toFixed(0)}${unit === 'days' ? 'd' : 'h'}`}`}
                    />
                  )}
                  {visibleBucketIndices.map(i => {
                    // Budget stays amber below capacity; only its excess is
                    // red — unrelated to Actual/EV,
                    // which never "overallocate" against a capacity Limit).
                    // Actual and EV both only show for a bucket that's
                    // actually elapsed and has a real recorded delta —
                    // neither is ever reprofiled into a future bucket (per
                    // Maro, 2026-09-10: "its meant to be PV, EV, AC").
                    // Slot width is ALWAYS a third of the group (never
                    // segments.length-dependent) — per Maro, same day:
                    // "still make space for the actual/forecast in future
                    // ones so its not disproportionate". A bucket with only
                    // Budget present used to get one bar spanning the WHOLE
                    // group width while a bucket with all three got three
                    // bars a third as wide each — same £ value, wildly
                    // different visual weight depending on how many series
                    // happened to have data that period. Reserving Actual's
                    // and EV's own slots even when empty keeps Budget's own
                    // bar width identical across every bucket.
                    const budget = budgetValues[i]
                    const actual = actualValues[i]
                    const ev = evValues[i]
                    const segments: { value: number; color: string; label: string; slot: number }[] = [
                      { value: budget, color: showOverallocation ? budgetBarBackground(budget, limitValue) : RESOURCE_USAGE_COLORS.budgeted, label: 'Budget', slot: 0 },
                    ]
                    if (!series.includes('budget')) segments.length = 0
                    if (series.includes('actual') && actual !== null) segments.push({ value: actual, color: RESOURCE_USAGE_COLORS.actual, label: 'Actual', slot: 1 })
                    if (series.includes('earned') && ev !== null) segments.push({ value: ev, color: RESOURCE_USAGE_COLORS.ev, label: 'Earned Value', slot: 2 })
                    const formatValue = (v: number) => unit === 'cost' ? `£${v.toFixed(0)}` : `${v.toFixed(1)}${unit === 'days' ? 'd' : 'h'}`
                    const groupWidth = PERIOD_COL_WIDTH - 12
                    const gap = 2
                    const segWidth = (groupWidth - gap * 2) / 3
                    return (
                      <div key={i} className="absolute" style={{ left: i * PERIOD_COL_WIDTH + 6, width: groupWidth, bottom: 0, height: chartHeight }}>
                        {segments.map(seg => (
                          <div
                            key={seg.label}
                            title={`${buckets[i].label} — ${seg.label}: ${formatValue(seg.value)}`}
                            className="absolute rounded-t-sm"
                            style={{
                              left: seg.slot * (segWidth + gap), width: segWidth,
                              bottom: 0, height: (seg.value / maxValue) * chartHeight,
                              background: seg.color,
                            }}
                          />
                        ))}
                      </div>
                    )
                  })}
                </div>
                {/* position:relative + absolute children, not flex — flex
                    would pack the (windowed) visible labels together at
                    the container's left edge instead of leaving each one
                    at its real bucket position, since flex has no concept
                    of "skipped" siblings the way an explicit left offset
                    does. */}
                <div className="relative text-gray-400 dark:text-prosota-muted mt-1" style={{ width: buckets.length * PERIOD_COL_WIDTH, height: 16 }}>
                  {visibleBucketIndices.map(i => (
                    <div key={i} className="absolute text-center" style={{ left: i * PERIOD_COL_WIDTH, width: PERIOD_COL_WIDTH }}>{buckets[i].label}</div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* The one visible, draggable scrollbar for this chart — its own
            native scrollbar stays hidden (rt-hide-scrollbar above) in
            favour of this, matching ResourceTrackingWidget's own "I want
            the scroll wheel at the bottom" strip. leftPaneWidth already
            covers both the table's own width *and* the y-axis gutter next
            to it (leftPaneWidth = table width + RESOURCE_CHART_Y_AXIS_WIDTH,
            see this widget's own Props), so the blank spacer below needs
            no further adjustment to line up with where the chart bars
            actually start. */}
        <div className="flex border-t border-gray-200 dark:border-prosota-line">
          <div style={{ width: leftPaneWidth, flexShrink: 0 }} />
          <div ref={footerScrollRef} onScroll={() => syncChartScroll('footer')} className="min-w-0 flex-1" style={{ overflowX: 'auto', overflowY: 'hidden' }}>
            <div style={{ width: buckets.length * PERIOD_COL_WIDTH, height: 14 }} />
          </div>
        </div>
        </div>
      )}
    </div>
  )
}

export const ResourceUsageProfileWidget = memo(ResourceUsageProfileWidgetImpl)
