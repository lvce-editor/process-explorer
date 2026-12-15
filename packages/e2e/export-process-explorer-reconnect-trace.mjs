import { readFile, writeFile } from 'node:fs/promises'

const input = new URL('renderer-worker-traces/_all.json', import.meta.url)
const output = new URL('reconnect-browser-timeline.json', import.meta.url)
const { timeline } = JSON.parse(await readFile(input, 'utf8'))

const markers = [
  ['retry', /(?:ProcessExplorer\.|["'])retry\b/i],
  ['socket-capability', /WebSocketCapability\.create/],
  ['closed', /Process explorer RPC connection was closed/],
  ['refresh-failed', /E_PROCESS_EXPLORER_REFRESH_FAILED/],
  ['error-panel', /ProcessExplorerError/],
  ['table', /ProcessExplorerTable/],
]

const entries = []
for (const {
  channel,
  changes,
  event,
  kind,
  payload,
  sequence,
  target,
  timestamp,
  truncated,
} of timeline.entries) {
  const summary =
    typeof payload === 'string' ? payload : JSON.stringify(changes ?? [])
  const matched = markers
    .filter(([, pattern]) => pattern.test(summary))
    .map(([name]) => name)
  if (
    kind === 'input' &&
    event === 'click' &&
    target.startsWith('BUTTON') &&
    target.includes('ButtonPrimary')
  ) {
    matched.push('primary-button-click')
  }
  if (matched.length !== 0) {
    entries.push({ channel, kind, matched, sequence, timestamp, truncated })
  }
}

await writeFile(
  output,
  `${JSON.stringify({ dropped: timeline.dropped, captured: timeline.entries.length, entries }, null, 2)}\n`,
)
