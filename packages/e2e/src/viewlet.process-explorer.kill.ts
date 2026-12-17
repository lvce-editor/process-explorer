import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.process-explorer.kill'

export const test: Test = async ({ Command, expect, Locator, ProcessExplorer }) => {
  // arrange
  await ProcessExplorer.open()
  // eslint-disable-next-line e2e/no-nondeterministic-values -- the marker names a real OS fixture process, so it must not match one left over from an earlier run
  const marker = `process-explorer-e2e-kill-${Date.now()}`

  try {
    await Command.execute('ProcessExplorer.createE2eFixtureProcess', marker)
    const row = Locator(`.ProcessExplorerRow[title*="${marker}"]`)
    const pidCell = row.locator('.ProcessExplorerCell').nth(1)
    await ProcessExplorer.refresh()
    await expect(row).toBeVisible()
    await expect(pidCell).toBeVisible()

    // act
    await ProcessExplorer.focusFirst()
    const focusedRow = Locator(`.ProcessExplorerRowFocused[title*="${marker}"]`)
    await expect(focusedRow).toBeVisible()
    await Command.execute('ProcessExplorer.killProcess')

    // assert
    await ProcessExplorer.refresh()
    await expect(row).toBeHidden()
  } finally {
    await Command.execute('ProcessExplorer.disposeE2eFixtureProcess', marker)
    await Command.execute('ProcessExplorer.setRootProcessId', -1)
    await ProcessExplorer.refresh()
  }
}
