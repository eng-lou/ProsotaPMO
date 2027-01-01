import type { Activity } from './types'

// Avoid date arrays spread into Math.min/max. Four dates per activity can
// exceed the JS argument limit even on a schedule of only 32k activities.
export function scheduleDateRange(activities: Activity[], now = new Date()) {
  let firstStart = Infinity, lastFinish = -Infinity
  let first = Infinity, last = -Infinity
  for (const a of activities) {
    const start = a.start ? Date.parse(a.start) : NaN
    const finish = a.finish ? Date.parse(a.finish) : NaN
    if (start < firstStart) firstStart = start
    if (finish > lastFinish) lastFinish = finish
    // A milestone may have only one date. Baselines affect the automatic
    // window, but never override the PS/PF live-project print presets.
    include(start)
    include(finish)
    if (a.bl_start) include(Date.parse(a.bl_start))
    if (a.bl_finish) include(Date.parse(a.bl_finish))
  }
  function include(time: number) {
    if (time < first) first = time
    if (time > last) last = time
  }
  const autoStart = new Date(first === Infinity ? now.getTime() : first)
  const autoFinish = new Date(last === -Infinity ? now.getTime() : last)
  if (first !== Infinity) {
    autoStart.setDate(autoStart.getDate() - 7)
    autoFinish.setDate(autoFinish.getDate() + 7)
  }
  return {
    autoStart, autoFinish,
    projectStart: firstStart === Infinity ? null : new Date(firstStart),
    projectFinish: lastFinish === -Infinity ? null : new Date(lastFinish),
  }
}
