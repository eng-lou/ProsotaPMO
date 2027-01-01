import assert from 'node:assert/strict'
import { test } from 'node:test'
import { build } from 'esbuild'

// Exercise the real download, version, cache and restore paths. Control only
// the HTTP wire and the browser's CacheStorage implementation.
const { outputFiles } = await build({
  entryPoints: ['src/modules/fourD/model3dFiles.ts'], bundle: true, write: false, format: 'esm',
  platform: 'node', define: { 'import.meta.env.VITE_API_URL': '""' },
  plugins: [{ name: 'restore-transport', setup(b) {
    b.onResolve({filter: /^axios$/}, () => ({path: 'axios', namespace: 'mock'}))
    b.onLoad({filter: /.*/, namespace: 'mock'}, () => ({ contents: `
      export default {
        create: () => ({interceptors:{request:{use(){}}, response:{use(){}}}, get:(...args) => globalThis.transport(...args)}),
        isAxiosError: e => !!e?.isAxiosError,
      }` }))
  } }],
})
const model = await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].text + '\n//# sourceURL=model-restore.js').toString('base64'))
const files = n => Array.from({ length: n }, (_, i) => ({
  project_id: 'p', id: String(i), content_version: 'a'.repeat(24), size_bytes: 1,
}))
const tick = () => new Promise(resolve => setImmediate(resolve))
const fresh = f => model.downloadSavedModels('p', f, new AbortController().signal)
function mockCache() {
  const items = new Map()
  globalThis.caches = {
    delete: async () => true,
    open: async () => ({
      keys: async () => [...items.keys()].map(key => ({url: 'https://test.invalid' + key})),
      match: async key => items.get(key)?.clone(),
      put: async (key, value) => items.set(key, value),
      delete: async req => items.delete(typeof req === 'string' ? req : new URL(req.url).pathname),
    }),
  }
  return items
}

test('42-file restore bounds pending blobs behind a slow parse and preserves original order', async () => {
  const cache = mockCache()
  const pending = []
  globalThis.transport = url => new Promise(resolve => pending.push({url, resolve}))
  const run = fresh(files(42))
  const first = run.next()
  await tick()
  assert.equal(pending.length, 4)
  const finish = i => pending[i].resolve({data:new Blob(['x'])})
  for (const i of [3, 1, 2]) finish(i)
  await tick()
  assert.equal(pending.length, 4, 'a slow first file cannot create an unbounded backlog')
  finish(0)
  assert.equal((await first).value.file.id, '0')
  for (let i = 1; i < 42; ++i) {
    const next = run.next()
    await tick()
    assert.equal(pending.length, Math.min(42, i+4))
    if (i+3 < 42) finish(i+3)
    assert.equal((await next).value.file.id, String(i))
  }
  assert.equal((await run.next()).done, true)
  assert.deepEqual(pending.map(r => r.url), files(42).map(f => `/api/v1/model3d-files/${f.id}/download`))
  await tick()
  assert.equal(cache.size, 42)
  let extraRequests = 0
  globalThis.transport = async () => { extraRequests++; throw {isAxiosError:true,response:{status:403}} }
  for await (const result of fresh(files(42))) assert.ok(result.blob)
  assert.equal(extraRequests, 0, 'a warm restore needs no per-file HTTP request after the versioned list')
})

test('an IFC revision invalidates warm bytes, direct exports and legacy listings revalidate', async () => {
  mockCache()
  const [file] = files(1)
  const calls = []
  let bytes = 'A'
  globalThis.transport = async url => {
    calls.push(url.split('/').at(-1))
    return { data: url.endsWith('/download') ? new Blob([bytes]) : {version:'b'.repeat(24)} }
  }
  const load = async item => {
    for await (const result of fresh([item])) assert.equal(await result.blob.text(), bytes)
    await tick()
  }
  await load(file)
  bytes = 'B'
  await load({...file,content_version:'b'.repeat(24)})
  await load({...file,content_version:null})
  await load({...file,content_version:'invalid'})
  assert.equal(await (await model.downloadModel3DFile(file)).text(), 'B')
  assert.deepEqual(calls, ['download','download','content-version','content-version','content-version'])
})

test('a failed file does not block later files or prune the cache', async () => {
  const items = mockCache()
  const key = '/__file-cache/model/p/old'
  items.set(key, new Response('old'))
  globalThis.transport = async url => {
    if (url.includes('/1/')) throw {isAxiosError:true,response:{status:403}}
    return {data:new Blob(['x'])}
  }
  const results = []
  for await (const entry of fresh(files(6))) results.push(entry)
  assert.equal(results[1].error.response.status, 403)
  assert.equal(results.filter(entry => entry.blob).length, 5)
  await tick()
  assert.ok(items.has(key))
  for await (const entry of fresh([])) assert.fail(entry)
  await tick()
  assert.equal(items.size, 0, 'a genuinely empty list can clear the project cache')
})

test('switching projects cancels in-flight transfers, with no retry, stale yield or prune', async () => {
  const items = mockCache()
  const key = '/__file-cache/model/p/old'
  items.set(key, new Response('old'))
  const control = new AbortController()
  let starts = 0, aborts = 0
  globalThis.transport = (_url, options) => new Promise((_, reject) => {
    starts++
    options.signal.addEventListener('abort', () => { aborts++; reject(new Error('cancelled')) })
  })
  const pending = model.downloadSavedModels('p', files(42), control.signal).next()
  await tick()
  control.abort()
  assert.equal((await pending).done, true)
  assert.equal(starts, 4)
  assert.equal(aborts, 4)
  assert.ok(items.has(key))
})

// React development mounts run setup, cleanup and setup again synchronously.
// Reproduce that sequence on the real effect, then switch while listing.
test('StrictMode restores once, stale listings cannot commit and failed listings never prune', async () => {
  const { readFileSync } = await import('node:fs')
  const source = readFileSync('src/modules/fourD/FourD.tsx','utf8').replace(/\r\n/g,'\n')
  const start = source.indexOf('  useEffect(() => {',source.indexOf('  const restoreSessionRef ='))
  const end = source.indexOf('\n  }, [selectedProject?.id, hasEverBeenActive])',start)
  assert.ok(start > 0 && end > start)
  const effect = source.slice(start,end).replaceAll("import('./ifcModel')",'Promise.resolve(engine)')
  const { outputFiles } = await build({ stdin:{contents:`
    export function make() {
      const state = { listings:[], restored:[], errors:[], busy:false }
      const setRestoringModels=value=>{state.busy=value}
      const selectedProject = {id:'A'}, hasEverBeenActive = true
      const ref = current=>({current}), restoreSessionRef=ref(null), ifcHandlesRef=ref([])
      const brokenModelObjectIdsRef=ref(new Set()), sceneObjectsRef=ref([]), elementTransformsRef=ref([])
      const ignore=()=>{}, console={error:ignore}, engine={resetRecenterOffset:ignore}
      const setGeometryPhase=ignore, setSceneObjects=ignore, setIfcHandles=ignore, setActiveIfcModelId=ignore
      const setSelectedExpressId=ignore, setSelectedExpressIds=ignore, setActiveObjectId=ignore, setSelectedObjectIds=ignore
      const setHiddenExpressIds=ignore, setIsolatedElementKeys=ignore, setUnloadedElementsByFileId=ignore
      const applyElementTransform=ignore, sectionBoxErrorMessage=()=> 'failed', addImportError=e=>state.errors.push(e)
      const listModel3DFiles=()=>new Promise((resolve,reject)=>state.listings.push({resolve,reject}))
      const listElementTransforms=async()=>[]
      async function* downloadSavedModels(id, files) { state.restored.push(files) }
      const useEffect = setup => state.mount=setup
      ${effect}
      })
      return state
    }`,loader:'ts'}, write:false,format:'esm' })
  const { make } = await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].text).toString('base64'))
  const state = make()
  state.mount()()
  const leave = state.mount()
  await tick()
  assert.equal(state.listings.length, 1)
  leave()
  const fail = state.mount()
  await tick()
  state.listings[0].resolve([{id:'old'}])
  await tick()
  assert.equal(state.busy, true, 'a stale restore must not unlock imports')
  state.listings[1].reject(new Error('offline'))
  await tick()
  assert.deepEqual(state.restored, [])
  assert.equal(state.errors.length, 1)
  assert.equal(state.busy, false)
  fail()
  const close = state.mount()
  await tick()
  state.listings[2].resolve([])
  await tick()
  assert.equal(state.busy, false)
  assert.deepEqual(state.restored, [[]])
  close()
})
