import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.process-explorer.click-highlight'

const defaultUpdateInterval = 1000

export const test: Test = async ({ Command, expect, Locator, ProcessExplorer }) => {
  // arrange
  await ProcessExplorer.open()
  // eslint-disable-next-line e2e/prefer-typed-api -- the runtime test API (@lvce-editor/server 0.128.9) has no ProcessExplorer.setUpdateInterval
  await Command.execute('ProcessExplorer.setUpdateInterval', -1)
  const nameCell = Locator('.ProcessExplorerNameCell[data-index="0"]')
  const focusedRow = Locator('.ProcessExplorerRowFocused[data-index="0"]')
  await expect(nameCell).toBeVisible()

  try {
    // act
    await ProcessExplorer.clickRow(0)

    // assert
    await expect(focusedRow).toBeVisible()
  } finally {
    // eslint-disable-next-line e2e/prefer-typed-api -- the runtime test API (@lvce-editor/server 0.128.9) has no ProcessExplorer.setUpdateInterval
    await Command.execute('ProcessExplorer.setUpdateInterval', defaultUpdateInterval)
  }
}
