import { readFile, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'

const require = createRequire(
  new URL('../server/src/server.js', import.meta.url),
)
const sharedProcess = dirname(require.resolve('@lvce-editor/shared-process'))
const { version } = JSON.parse(
  await readFile(join(sharedProcess, 'package.json'), 'utf8'),
)

const trace = `function traceReconnect(event, ipc, details) {
  console.error('[process-explorer-reconnect]', JSON.stringify({
    event,
    time: Date.now(),
    monotonicTime: performance.now(),
    pid: ipc?.pid,
    connected: ipc?._rawIpc?.connected,
    exitCode: ipc?._rawIpc?.exitCode,
    ...details,
  }))
}`

const patch = async (name, replacements) => {
  const path = join(sharedProcess, 'src', 'parts', name, `${name}.js`)
  let source = await readFile(path, 'utf8')
  for (const [before, after] of replacements) {
    if (source.split(before).length !== 2) {
      throw new Error(
        `Expected one match in shared-process ${version} at ${path}: ${before}`,
      )
    }
    source = source.replace(before, after)
  }
  await writeFile(path, `${source}\n${trace}\n`)
  console.info(`Tracing shared-process ${version} at ${path}`)
}

await patch('ProcessExplorer', [
  [
    '  if (!state.ipc) {\n    const ipcPromise = LaunchProcessExplorer.launchProcessExplorer()',
    `  traceReconnect('acquire', undefined, { cached: Boolean(state.ipc), refCount: state.refCount })
  if (!state.ipc) {
    const ipcPromise = LaunchProcessExplorer.launchProcessExplorer()`,
  ],
  [
    '      (ipc) => {\n        const handleClose = () => {',
    `      (ipc) => {
        traceReconnect('launched', ipc)
        const handleClose = () => {
          traceReconnect('close', ipc, { current: state.ipc === ipcPromise, refCount: state.refCount })`,
  ],
  [
    'export const decreaseRefCount = () => {',
    `export const decreaseRefCount = () => {
  traceReconnect('release', undefined, { refCount: state.refCount })`,
  ],
])

await patch('HandleIncomingIpc', [
  [
    '  const error = await ApplyIncomingIpcResponse.applyIncomingIpcResponse(target, response, ipcId)',
    `  const traceProcessExplorer = ipcId === IpcId.ProcessExplorer
  if (traceProcessExplorer) {
    traceReconnect('handoff-start', target)
  }
  const error = await ApplyIncomingIpcResponse.applyIncomingIpcResponse(target, response, ipcId)
  if (traceProcessExplorer) {
    traceReconnect('handoff-end', target, {
      outcome: !error ? 'success' : String(error).includes('IPC channel is closed') ? 'closed' : 'error',
    })
  }`,
  ],
])
