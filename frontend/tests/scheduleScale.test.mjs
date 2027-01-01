import assert from 'node:assert/strict'
import { test } from 'node:test'
import { build } from 'esbuild'

const { outputFiles } = await build({
  stdin: { resolveDir: process.cwd(), contents: `
    export { scheduleDateRange } from './src/modules/scheduling/scheduleDateRange'
    export { assignmentDateRange, eachDate } from './src/modules/scheduling/useResourcesTabData'
    export { computeTimeMarks, computePeriodBuckets } from './src/modules/scheduling/ganttZoom'
    export { resourceTrackingReport } from './src/modules/scheduling/resourceTrackingReport'
  ` },
  bundle: true, write: false, format: 'esm', platform: 'browser',
  plugins: [{ name: 'no-network', setup(build) {
    build.onResolve({ filter: /(?:^|\/)api$/ }, () => ({ path: 'api', namespace: 'stub' }))
    build.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: 'export const api = {}' }))
  } }],
})
const { scheduleDateRange, assignmentDateRange, eachDate, computeTimeMarks, computePeriodBuckets, resourceTrackingReport } =
  await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].text).toString('base64'))

test('large programme ranges include baselines only for Gantt and preserve the live print anchors', () => {
  const a = { start: '2027-02-12T13:45', finish: '2027-02-18T10:15', bl_start: '2027-01-09T09:00', bl_finish: '2027-04-14T10:20' }
  // A spread call with 320,000 dates fails on common JS engines.
  const activities = Array(80000).fill(a)
  activities.push({ start: null, finish: '2027-02-28T17:00' }, { start: '2027-02-02T11:30', finish: null })
  assert.deepEqual(scheduleDateRange(activities), {
    projectStart: new Date('2027-02-02T11:30'), projectFinish: new Date('2027-02-28T17:00'),
    autoStart: new Date('2027-01-02T09:00'), autoFinish: new Date('2027-04-21T10:20'),
  })
  assert.deepEqual(assignmentDateRange(new Map([['r', Array(80000).fill({ activity: a })]])), {
    start: new Date('2027-02-05T13:45'), end: new Date('2027-02-25T10:15'),
  })
})

test('undated schedules retain today and empty resources retain the 30-day fallback', () => {
  const now = new Date('2027-02-01T09:00')
  assert.deepEqual(scheduleDateRange([{ start: null, finish: 'bad date' }], now), {
    projectStart: null, projectFinish: null, autoStart: now, autoFinish: now,
  })
  assert.deepEqual(assignmentDateRange(new Map(), now), { start: now, end: new Date('2027-03-03T09:00') })
  assert.equal(now.getDate(), 1)
})

test('time marks and resource buckets keep existing day, week and month labels', () => {
  const start = new Date(2027, 0, 4)
  for (const zoom of ['day', 'week', 'month']) {
    const options = zoom === 'month' ? { month: 'short', year: 'numeric' } : { day: '2-digit', month: 'short' }
    const buckets = computePeriodBuckets(start, new Date(2027, 2, 1), zoom)
    const marks = computeTimeMarks(start, 56, zoom)
    buckets.forEach(({ label, start }, i) => {
      assert.equal(label, start.toLocaleDateString('en-GB', options))
      assert.equal(marks[i].label, label)
    })
  }
})

test('pool and profile only reports skip all tracking work', () => {
  const data = { get buckets() { assert.fail('generated an unused tracking grid') } }
  assert.deepEqual(resourceTrackingReport(new Set(['pool', 'profile']), [], data), [])
})

test('sparse tracking reports keep overrides, selection, units, capacity, AC and EV when collapsed', () => {
  const buckets = computePeriodBuckets(new Date(2027, 0, 4), new Date(2027, 0, 18), 'week')
  const [d0, d1, d2] = eachDate(buckets[0].start, buckets[0].end)
  const d7 = eachDate(buckets[1].start, buckets[1].end)[0]
  const resources = [{ id: 'r', name: 'Team', max_hours_per_day: '8', rate: '320' }, { id: 'no rows' }]
  const row = id => ({ activity: { id, code: id, task_name: 'Task ' + id }, assignment: { id } })
  const cell = (assignment_id, date, hours) => ({ assignment_id, date, hours })
  const data = {
    buckets, assignmentsByResource: new Map([['r', [row('A'), row('B'), row('C')]]]),
    spreadByResource: new Map([['r', {
      cells: [cell('A', d2, '5'), cell('A', d1, '4'), cell('B', d0, '6'), cell('A', d1, '0'),
        cell('A', d0, '2'), cell('B', d7, '3'), cell('out', d7, '20'), cell('B', '2028-01-10', '12')],
      days: [{ date: d0, capacity: '8' }, { date: d7, capacity: '6' }],
    }]]),
  }
  const figures = {
    actualByAssignment: new Map([['A', [0, null]], ['B', [40, 50]]]),
    evByAssignment: new Map([['B', [30, null]]]),
  }
  for (const [unit, factor] of [['hours', 1], ['days', 1 / 8], ['cost', 40]]) {
    const run = (selected = [], collapsed = []) => resourceTrackingReport(
      new Set(['tracking']), resources, data, new Set(selected), new Set(collapsed), unit, figures,
    )
    const [group] = run()
    assert.deepEqual(group.bucketHours, [13 * factor, 3 * factor])
    assert.deepEqual(group.capacity, [8 * factor, 6 * factor])
    assert.deepEqual(group.rows.map(row => row.bucketHours), [[7 * factor, 0], [6 * factor, 3 * factor], [0, 0]])
    assert.deepEqual(group.actual, [40, 50])
    assert.deepEqual(group.earned, [30, null])
    assert.deepEqual(run([], ['r']), [{ ...group, rows: [] }])
    assert.deepEqual(run(['A'], ['r']), [{ ...group, bucketHours: [7 * factor, 0], rows: [], actual: [0, null], earned: [null, null] }])
    assert.deepEqual(run(['elsewhere']), [])
  }
})
