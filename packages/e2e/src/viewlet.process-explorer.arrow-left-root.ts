import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.process-explorer.arrow-left-root'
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
    await ProcessExplorer.clickRow(1)
    await ProcessExplorer.clickRow(0)
    await expect(parent).toBeFocused()
    await ProcessExplorer.handleArrowLeft()
    await expect(parent).toHaveAttribute('aria-expanded', 'false')
    await ProcessExplorer.handleArrowLeft()
    await expect(parent).toBeFocused()
    await expect(parent).toHaveAttribute('aria-expanded', 'false')
  } finally {
    await ProcessExplorer.expandAll()
    await Command.execute('ProcessExplorer.setRootProcessId', -1)
    // eslint-disable-next-line e2e/prefer-typed-api -- the runtime test API (@lvce-editor/server 0.128.9) has no ProcessExplorer.setUpdateInterval
    await Command.execute('ProcessExplorer.setUpdateInterval', 1000)
    await ProcessExplorer.refresh()
  }
}
