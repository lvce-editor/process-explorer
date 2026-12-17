import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.process-explorer.copy-all'

const copiedTableRegex = /^Name\tPID\tMemory\n[^\t\n]+\t\d+\t\d+(\.\d)? [kMGT]?B(\n|$)/

export const test: Test = async ({ ClipBoard, Command, ContextMenu, expect, Locator, ProcessExplorer }) => {
  // arrange
  await ClipBoard.enableMemoryClipBoard()
  await ProcessExplorer.open()
  // eslint-disable-next-line e2e/no-nondeterministic-values -- the marker names a real OS fixture process, so it must not match one left over from an earlier run
  const marker = `process-explorer-e2e-copy-all-${Date.now()}`

  try {
    await Command.execute('ProcessExplorer.createE2eFixtureProcess', marker)
    const row = Locator(`.ProcessExplorerRow[title*="${marker}"]`)
    await ProcessExplorer.refresh()
    await expect(row).toBeVisible()
    await ProcessExplorer.focusFirst()
    const focusedRow = Locator(`.ProcessExplorerRowFocused[title*="${marker}"]`)
    await expect(focusedRow).toBeVisible()
    await ClipBoard.writeText('unchanged')

    // act
    // Windows WebKit cannot render this menu because it lacks OffscreenCanvas.
    if (typeof OffscreenCanvas === 'undefined') {
      await Command.execute('ProcessExplorer.copyAll')
    } else {
      await Command.execute('ProcessExplorer.handleContextMenu')
      const copyAll = Locator('.MenuItem', { hasText: 'Copy All' })
      await expect(copyAll).toBeVisible()
      await ContextMenu.selectItem('Copy All')
    }

    // assert
    await ClipBoard.shouldHaveText(copiedTableRegex)
  } finally {
    await Command.execute('ProcessExplorer.disposeE2eFixtureProcess', marker)
    await Command.execute('ProcessExplorer.setRootProcessId', -1)
    await ProcessExplorer.refresh()
  }
}
