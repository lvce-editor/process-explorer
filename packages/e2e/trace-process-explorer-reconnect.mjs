import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../..', import.meta.url))
const nodeModules = join(root, 'node_modules')
const sharedProcess = join(nodeModules, '@lvce-editor', 'shared-process')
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

const patch = async (path, replacements, footer = '') => {
  let source = await readFile(path, 'utf8')
  for (const [before, after] of replacements) {
    if (source.split(before).length !== 2) {
      throw new Error(`Expected one match at ${path}: ${before}`)
    }
    source = source.replace(before, after)
  }
  await writeFile(path, `${source}\n${footer}\n`)
  console.info(`Tracing ${path}`)
}

const patchSharedProcess = (name, replacements) =>
  patch(
    join(sharedProcess, 'src', 'parts', name, `${name}.js`),
    replacements,
    trace,
  )

console.info(`Tracing shared-process ${version}`)

await patchSharedProcess('ProcessExplorer', [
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

await patchSharedProcess('HandleIncomingIpc', [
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

const workerTrace = `function traceWorkerReconnect(event) {
  console.info('[process-explorer-worker-reconnect]', JSON.stringify({ event, time: Date.now() }));
}`

await patch(
  join(root, '.tmp', 'dist-process-explorer-worker', 'index.js'),
  [
    [
      'const reconnect = async state => {',
      `const reconnect = async state => {
  traceWorkerReconnect('retry-start');`,
    ],
    [
      '    await retireClosedConnection();',
      `    traceWorkerReconnect('retire-start');
    await retireClosedConnection();
    traceWorkerReconnect('retire-done');`,
    ],
    [
      '    rootPid: -1\n  });\n  if (get(uid)',
      `    rootPid: -1
  });
  traceWorkerReconnect(newState.errorCode || newState.errorMessage ? 'retry-error' : 'retry-done');
  if (get(uid)`,
    ],
    [
      'const launchProcessExplorerNode = async onClose => {',
      `const launchProcessExplorerNode = async onClose => {
  traceWorkerReconnect('capability-start');`,
    ],
    [
      "      const webSocket = new WebSocket(url, protocols);\n      webSocket.addEventListener('close', onClose);",
      `      traceWorkerReconnect('socket-start');
      const webSocket = new WebSocket(url, protocols);
      webSocket.addEventListener('open', () => traceWorkerReconnect('socket-open'), { once: true });
      webSocket.addEventListener('error', () => traceWorkerReconnect('socket-error'), { once: true });
      webSocket.addEventListener('close', onClose);`,
    ],
    [
      "    throw new VError(error, 'Failed to create process explorer websocket rpc');",
      `    traceWorkerReconnect('launch-error');
    throw new VError(error, 'Failed to create process explorer websocket rpc');`,
    ],
  ],
  workerTrace,
)

await patch(join(nodeModules, '@lvce-editor', 'server', 'src', 'server.js'), [
  [
    'const handleUpgrade = (request, socket) => {',
    `const handleUpgrade = (request, socket) => {
  if (request.url?.split('?')[0].endsWith('/process-explorer')) {
    console.error('[process-explorer-server-reconnect]', JSON.stringify({ event: 'upgrade', time: Date.now() }));
  }`,
  ],
])

await patch(
  join(
    nodeModules,
    '@lvce-editor',
    'test-with-playwright-worker',
    'dist',
    'workerMain.js',
  ),
  [
    [
      '  const pageMessages = failOnConsoleMessages ? createPageMessages(page) : undefined;\n  let results;',
      `  const pageMessages = failOnConsoleMessages ? createPageMessages(page) : undefined;
  page.on('console', (message) => {
    const text = message.text();
    if (text.startsWith('[process-explorer-worker-reconnect] ')) console.error(text);
  });
  let results;`,
    ],
  ],
)
