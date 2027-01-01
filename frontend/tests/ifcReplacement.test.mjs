import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { transform } from 'esbuild'

// Exercise the workspace handlers with a controlled upload and scene state.
// Keep the old handle, new handle and persisted record independently observable.
const source = readFileSync('src/modules/fourD/FourD.tsx','utf8').replace(/\r\n/g,'\n')
const handlers = ['handleImportPointCloud', 'handleImportIfc', 'performUnloadIfc', 'persistModelFile'].map(name => {
  const start = source.indexOf('  const '+name+' = async ')
  assert.ok(start >= 0)
  return source.slice(start,source.indexOf('\n  }',start)+4)
}).join('\n').replaceAll("import('./ifcModel')", 'Promise.resolve(model)')
const { code } = await transform(`
export function make(existing, model, uploadModel3DFile) {
  const controller = new AbortController()
  const restoreSessionRef = {current:{signal:controller.signal}}
  let restoringModels = false
  const scanCalls = []
  const parseXyzFile = async () => { scanCalls.push('parse'); return {} }
  const uploadSiteCapture = async () => { scanCalls.push('upload'); return {id:'capture'} }
  const setSiteCaptures = () => scanCalls.push('install')
  const defaultSourceUpAxis = () => 'z'
  const pendingIfcSave = {current:null}, selectedProject = {id:'p'}, period = null
  const sceneObjectsRef = {current:existing?[{id:'ifc-1',kind:'ifc',name:'tower.ifc',fileId:'old'}]:[]}
  const ifcHandlesRef = {current:existing?[{modelID:1}]:[]}
  const setSceneObjects = fn => sceneObjectsRef.current=fn(sceneObjectsRef.current)
  const setIfcHandles = fn => ifcHandlesRef.current=fn(ifcHandlesRef.current)
  const ignore = () => {}
  const setGeometryPhase = ignore, setImporting = ignore, setActiveIfcModelId = ignore
  const setSelectedExpressId = ignore, setSelectedExpressIds = ignore, clearImportErrorsForFile = ignore
  const setActiveObjectId = ignore, setSelectedObjectIds = ignore, setUploadProgress = ignore
  const activeIfcModelId = 'ifc-1', axios = {isAxiosError:()=>false}, console = {error:ignore}
  const errors = [], deleted = []
  const enqueueUpload = task => task()
  const deleteModel3DFile = async id => deleted.push(id)
  const addImportError = msg => errors.push(msg)
  ${handlers}
  return {
    restoring:() => { restoringModels = true },
    scan:name => handleImportPointCloud({name}, controller.signal), scanCalls,
    start:()=>handleImportIfc({name:'tower.ifc'}, 'z', 'tower.ifc'),
    unload:()=>performUnloadIfc('ifc-2'), switchProject:()=>controller.abort(),
    files:()=>sceneObjectsRef.current.map(o=>o.fileId), deleted, errors,
  }
}`,{loader:'ts',format:'esm'})
const { make } = await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))
function fixture(existing = true, corrupt = false) {
  const disposed = []
  let save, fail
  const model = {
    loadIfcModel: async () => {
      if (corrupt) throw new Error('bad IFC')
      return {modelID:2, object:{userData:{}}}
    },
    disposeIfcModel: handle => disposed.push(handle.modelID),
  }
  const state = make(existing, model, () => new Promise((resolve,reject) => {
    save = () => resolve({id:'new'})
    fail = () => reject(new Error('connection lost'))
  }))
  return { ...state, disposed, save:()=>save(), fail:()=>fail() }
}
const tick = () => new Promise(resolve=>setImmediate(resolve))

test('an invalid IFC or failed replacement upload leaves the previous model in place', async () => {
  const bad = fixture(true,true)
  await bad.start()
  assert.deepEqual(bad.files(), ['old'])
  assert.deepEqual(bad.deleted, [])
  assert.deepEqual(bad.disposed, [])
  const app = fixture()
  const task = app.start()
  await tick()
  app.fail()
  await task
  assert.match(app.errors[0], /replacement/)
  assert.deepEqual(app.deleted, [])
  assert.deepEqual(app.disposed, [2])
  assert.deepEqual(app.files(), ['old'])
})

test('successful replacement retires the old local handle only after commit, without a DELETE', async () => {
  const app = fixture()
  const task = app.start()
  await tick()
  assert.deepEqual(app.files(), ['old'])
  assert.deepEqual(app.disposed, [])
  app.save()
  await task
  assert.deepEqual(app.files(), ['new'])
  assert.deepEqual(app.disposed, [1])
  assert.deepEqual(app.deleted, [])
})

test('switching projects during replacement cannot publish a stale model or delete the saved upload', async () => {
  const app = fixture()
  const task = app.start()
  await tick()
  app.switchProject()
  app.save()
  await task
  assert.deepEqual(app.files(), ['old'])
  assert.deepEqual(app.disposed, [2])
  assert.deepEqual(app.deleted, [])
})

test('first import retains preview and honours explicit unload during upload', async () => {
  const app = fixture(false)
  const task = app.start()
  await tick()
  assert.deepEqual(app.files(), [null])
  await app.unload()
  app.save()
  await task
  assert.deepEqual(app.files(), [])
  assert.deepEqual(app.disposed, [2])
  assert.deepEqual(app.deleted, ['new'])
})

test('switch while reading a large IFC releases the engine before parsing stale bytes', async () => {
  const src = readFileSync('src/modules/fourD/ifcModel.ts', 'utf8').replace(/\r\n/g,'\n')
  const start = src.indexOf('let sharedRecenterOffset:')
  const end = src.indexOf('\n}', src.indexOf('export async function loadIfcModel(')) + 2
  assert.ok(start > 0 && end > start)
  const {code} = await transform(`
    let nextAppModelId=1
    const cancelIfcGeometryPreparations=()=>{}
    const prepareIfcGeometry=async()=>undefined
    export const calls=[]
    const createApi=async()=>({
      OpenModel:()=>{calls.push('parse'); return 1}, CloseModel:()=>calls.push('close'),
      Dispose:()=>calls.push('dispose'),
    })
    ${src.slice(start,end)}
  `,{loader:'ts',format:'esm'})
  const engine = await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))
  const request = engine.loadIfcModel({arrayBuffer:async()=>{
    engine.resetRecenterOffset()
    return new ArrayBuffer(1)
  }})
  await assert.rejects(request, {name:'AbortError'})
  assert.deepEqual(engine.calls, ['dispose'])
})

test('IFC import cannot bypass a saved model still waiting to restore', async () => {
  const app = fixture(false)
  app.restoring()
  await app.start()
  assert.deepEqual(app.files(), [])
  assert.deepEqual(app.deleted, [])
})

test('switching project cancels queued scans and discards late scan results', async () => {
  for (const name of ['scan.xyz', 'scan.e57']) {
    const app = fixture(false)
    const job = app.scan(name)
    app.switchProject()
    await job
    await app.scan(name)
    assert.deepEqual(app.scanCalls, [name.endsWith('.xyz') ? 'parse' : 'upload'])
    assert.deepEqual(app.errors, [])
  }
  const app = fixture(false)
  const job = app.scan('scan.xyz')
  await Promise.resolve()
  app.switchProject()
  await job
  assert.deepEqual(app.scanCalls, ['parse', 'upload'])
  assert.deepEqual(app.errors, [])
})
