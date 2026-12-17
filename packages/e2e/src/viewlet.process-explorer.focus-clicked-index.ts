import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.process-explorer.focus-clicked-index'

const defaultUpdateInterval = 1000

export const test: Test = async ({ expect, Locator, ProcessExplorer }) => {
  // arrange
  await ProcessExplorer.open()
  await ProcessExplorer.setUpdateInterval(-1)

  try {
    // act
    await ProcessExplorer.clickRow(1)

    // assert
    const focusedRow = Locator('.ProcessExplorerRowFocused[data-index="1"]')
    await expect(focusedRow).toBeVisible()
  } finally {
    await ProcessExplorer.setUpdateInterval(defaultUpdateInterval)
  }
}
