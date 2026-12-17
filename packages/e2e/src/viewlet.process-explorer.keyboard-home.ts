import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.process-explorer.keyboard-home'
export const test: Test = async ({ Command, Developer, expect, Locator, ProcessExplorer }) => {
  await Developer.openProcessExplorer()
  const table = Locator('.ProcessExplorerTable')
  const parent = Locator('.ProcessExplorerRow[data-index="0"]')
  const childIndex = 1
  const child = Locator(`.ProcessExplorerRow[data-index="${childIndex}"]`)
  try {
    // eslint-disable-next-line e2e/prefer-typed-api -- the runtime test API (@lvce-editor/server 0.128.9) has no ProcessExplorer.setUpdateInterval
    await Command.execute('ProcessExplorer.setUpdateInterval', -1)
    await Command.execute('ProcessExplorer.setRootProcessId', -1)
    await ProcessExplorer.refresh()
    await ProcessExplorer.expandAll()
    await expect(table).toBeVisible()
    await expect(parent).toBeVisible()
    await expect(parent).toHaveAttribute('aria-expanded', 'true')
    await expect(child).toBeVisible()
    await ProcessExplorer.clickRow(1)
    await expect(child).toBeFocused()
    await ProcessExplorer.focusFirst()
    const focusedFirstRow = Locator('.ProcessExplorerRowFocused[data-index="0"]')
    await expect(focusedFirstRow).toBeFocused()
  } finally {
    await ProcessExplorer.expandAll()
    await Command.execute('ProcessExplorer.setRootProcessId', -1)
    // eslint-disable-next-line e2e/prefer-typed-api -- the runtime test API (@lvce-editor/server 0.128.9) has no ProcessExplorer.setUpdateInterval
    await Command.execute('ProcessExplorer.setUpdateInterval', 1000)
    await ProcessExplorer.refresh()
  }
}
