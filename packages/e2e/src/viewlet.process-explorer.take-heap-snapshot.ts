import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.process-explorer.take-heap-snapshot'

const isWebKit = navigator.userAgent.includes('AppleWebKit') && !navigator.userAgent.includes('Chrome')

// The fixture requires the Unix Node.js inspector signal used to take snapshots.
export const skip = navigator.platform === 'Win32'

export const test: Test = async ({ Command, ContextMenu, expect, Locator, ProcessExplorer }) => {
  await ProcessExplorer.open()
  // eslint-disable-next-line e2e/no-nondeterministic-values -- the marker names a real OS fixture process, so it must not match one left over from an earlier run
  const marker = `process-explorer-e2e-heap-snapshot-${Date.now()}`

  try {
    await Command.execute('ProcessExplorer.createE2eFixtureProcess', marker)
    const row = Locator(`.ProcessExplorerRow[title*="${marker}"]`)
    await ProcessExplorer.refresh()
    await expect(row).toBeVisible()

    await ProcessExplorer.focusFirst()
    const focusedRow = Locator(`.ProcessExplorerRowFocused[title*="${marker}"]`)
    await expect(focusedRow).toBeVisible()
    await Command.execute('ProcessExplorer.handleContextMenu')
    const takeHeapSnapshot = Locator('.MenuItem', {
      hasText: 'Take Heap Snapshot',
    })
    await expect(takeHeapSnapshot).toBeVisible()
    await ContextMenu.selectItem('Take Heap Snapshot')

    const heapSnapshotTab = Locator('.MainTabSelected[title$=".heapsnapshot"]')
    await expect(heapSnapshotTab).toBeVisible()
    if (isWebKit) {
      return
    }
    const viewletError = Locator('.Viewlet.Error')
    await expect(viewletError).toBeHidden()
  } finally {
    await Command.execute('ProcessExplorer.disposeE2eFixtureProcess', marker)
    await Command.execute('ProcessExplorer.setRootProcessId', -1)
    await ProcessExplorer.refresh()
  }
}
