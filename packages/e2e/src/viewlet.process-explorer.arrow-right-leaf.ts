import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.process-explorer.arrow-right-leaf'
export const test: Test = async ({ Command, Developer, expect, Locator, ProcessExplorer }) => {
  await Developer.openProcessExplorer()
  const table = Locator('.ProcessExplorerTable')
  const parent = Locator('.ProcessExplorerRow[data-index="0"]')
  const child = Locator('.ProcessExplorerRow[data-index="1"]')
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
    const leaf = Locator('.ProcessExplorerTableBody > .ProcessExplorerRow:not([aria-expanded]):last-child')
    await expect(leaf).toBeVisible()
    await ProcessExplorer.clickRow(0)
    await ProcessExplorer.focusLast()
    await expect(leaf).toBeFocused()
    await ProcessExplorer.handleArrowRight()
    await expect(leaf).toBeFocused()
    await expect(child).toBeVisible()
  } finally {
    await ProcessExplorer.expandAll()
    await Command.execute('ProcessExplorer.setRootProcessId', -1)
    // eslint-disable-next-line e2e/prefer-typed-api -- the runtime test API (@lvce-editor/server 0.128.9) has no ProcessExplorer.setUpdateInterval
    await Command.execute('ProcessExplorer.setUpdateInterval', 1000)
    await ProcessExplorer.refresh()
  }
}
