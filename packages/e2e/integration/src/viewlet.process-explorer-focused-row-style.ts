import type { TestApi } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.process-explorer-focused-row-style'

type StyleTestApi = Pick<TestApi, 'Command' | 'expect' | 'Locator'> & {
  tabBackward: () => Promise<void>
  tabForward: () => Promise<void>
}

export const test = async ({ Developer, expect, Locator, ProcessExplorer, tabBackward, tabForward }: StyleTestApi): Promise<void> => {
  await Developer.openProcessExplorer()
  await ProcessExplorer.setUpdateInterval(-1)
  const table = Locator('.ProcessExplorerTable')
  const firstRow = Locator('.ProcessExplorerRow[data-index="0"]')
  const secondRow = Locator('.ProcessExplorerRow[data-index="1"]')

  try {
    await expect(table).toBeVisible()
    await expect(firstRow).toBeVisible()
    await expect(secondRow).toBeVisible()

    await ProcessExplorer.clickRow(0)
    await expect(firstRow).toBeFocused()
    await expect(firstRow).toHaveCSS('outline-style', 'none')
    await expect(firstRow).toHaveAttribute('tabindex', '0')
    await expect(firstRow).toHaveClass('ProcessExplorerRow ProcessExplorerRowFocused')
    await expect(firstRow).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
    await expect(firstRow).toHaveAttribute('role', 'row')

    await ProcessExplorer.focusNext()
    await expect(secondRow).toBeFocused()
    await expect(secondRow).toHaveCSS('outline-style', 'none')
    await expect(secondRow).toHaveAttribute('tabindex', '0')
    await expect(firstRow).toHaveAttribute('tabindex', '-1')
    await expect(secondRow).toHaveClass('ProcessExplorerRow ProcessExplorerRowFocused')

    await ProcessExplorer.focusPrevious()
    await expect(firstRow).toBeFocused()
    await expect(firstRow).toHaveCSS('outline-style', 'none')

    await tabForward()
    await expect(firstRow).not.toBeFocused()
    await tabBackward()
    await expect(firstRow).toBeFocused()
    await expect(firstRow).toHaveCSS('outline-style', 'none')
  } finally {
    await ProcessExplorer.setUpdateInterval(1000)
  }
}
