import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.process-explorer.focus-next-boundary'

const defaultUpdateInterval = 1000

export const test: Test = async ({ Command, expect, Locator, ProcessExplorer }) => {
  // arrange
  await ProcessExplorer.open()
  // eslint-disable-next-line e2e/prefer-typed-api -- the runtime test API (@lvce-editor/server 0.128.9) has no ProcessExplorer.setUpdateInterval
  await Command.execute('ProcessExplorer.setUpdateInterval', -1)

  try {
    await ProcessExplorer.focusLast()

    // act
    await ProcessExplorer.focusNext()

    // assert
    const focusedRow = Locator('.ProcessExplorerTableBody > .ProcessExplorerRow:last-child.ProcessExplorerRowFocused')
    await expect(focusedRow).toBeVisible()
  } finally {
    // eslint-disable-next-line e2e/prefer-typed-api -- the runtime test API (@lvce-editor/server 0.128.9) has no ProcessExplorer.setUpdateInterval
    await Command.execute('ProcessExplorer.setUpdateInterval', defaultUpdateInterval)
  }
}
