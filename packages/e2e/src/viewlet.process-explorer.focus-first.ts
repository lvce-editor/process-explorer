import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.process-explorer.focus-first'

const defaultUpdateInterval = 1000

export const test: Test = async ({ expect, Locator, ProcessExplorer }) => {
  // arrange
  await ProcessExplorer.open()
  await ProcessExplorer.setUpdateInterval(-1)

  try {
    // act
    await ProcessExplorer.focusFirst()

    // assert
    const focusedRow = Locator('.ProcessExplorerRowFocused[data-index="0"]')
    await expect(focusedRow).toBeVisible()
    await expect(focusedRow).toHaveAttribute('tabindex', '0')
  } finally {
    await ProcessExplorer.setUpdateInterval(defaultUpdateInterval)
  }
}
