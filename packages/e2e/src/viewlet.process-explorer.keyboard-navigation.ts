import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.process-explorer.keyboard-navigation'

const defaultUpdateInterval = 1000

export const test: Test = async ({ Command, expect, Locator, ProcessExplorer }) => {
  // arrange
  await ProcessExplorer.open()
  // eslint-disable-next-line e2e/prefer-typed-api -- the runtime test API (@lvce-editor/server 0.128.9) has no ProcessExplorer.setUpdateInterval
  await Command.execute('ProcessExplorer.setUpdateInterval', -1)
  const table = Locator('.ProcessExplorerTable')
  await expect(table).toBeVisible()
  const firstRow = Locator('.ProcessExplorerRow[data-index="0"]')
  const secondRow = Locator('.ProcessExplorerRow[data-index="1"]')

  try {
    await expect(firstRow).toBeVisible()
    await expect(secondRow).toBeVisible()

    // act
    await ProcessExplorer.clickRow(0)
    await expect(firstRow).toHaveAttribute('tabindex', '0')
    await expect(firstRow).toBeFocused()
    await ProcessExplorer.focusNext()

    // assert
    const focusedSecondRow = Locator('.ProcessExplorerRowFocused[data-index="1"]')
    await expect(focusedSecondRow).toBeVisible()
    await expect(focusedSecondRow).toBeFocused()

    // act
    await ProcessExplorer.focusPrevious()

    // assert
    const focusedFirstRow = Locator('.ProcessExplorerRowFocused[data-index="0"]')
    await expect(focusedFirstRow).toBeVisible()
    await expect(focusedFirstRow).toBeFocused()

    // act
    await ProcessExplorer.focusNext()

    // assert
    await expect(focusedSecondRow).toBeVisible()
    await expect(focusedSecondRow).toBeFocused()

    // act
    await ProcessExplorer.focusPrevious()

    // assert
    await expect(focusedFirstRow).toBeVisible()
    await expect(focusedFirstRow).toBeFocused()
  } finally {
    // eslint-disable-next-line e2e/prefer-typed-api -- the runtime test API (@lvce-editor/server 0.128.9) has no ProcessExplorer.setUpdateInterval
    await Command.execute('ProcessExplorer.setUpdateInterval', defaultUpdateInterval)
  }
}
