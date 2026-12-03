import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.process-explorer.expand-collapse'

// Requires the integrated process explorer and its process-list backend.
export const skip = 1

export const test: Test = async ({ expect, Locator, ProcessExplorer }) => {
  // arrange
  await ProcessExplorer.open()
  const table = Locator('.ProcessExplorerTable')
  const expandableRow = Locator(
    '.ProcessExplorerRow[aria-expanded="true"]',
  ).nth(0)
  const collapsedRow = Locator(
    '.ProcessExplorerRow[aria-expanded="false"]',
  ).nth(0)
  const expandedRow = Locator('.ProcessExplorerRow[aria-expanded="true"]').nth(
    0,
  )
  await expect(table).toBeVisible()
  await expect(expandableRow).toBeVisible()

  // act
  await ProcessExplorer.collapseAll()

  // assert
  await expect(collapsedRow).toBeVisible()

  // act
  await ProcessExplorer.expandAll()

  // assert
  await expect(expandedRow).toBeVisible()
}
