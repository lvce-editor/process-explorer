import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.process-explorer.zz-node-process-killed'

export const test: Test = async ({ Command, ComponentState, ContextMenu, expect, Locator, ProcessExplorer }) => {
  // arrange
  await ProcessExplorer.open()
  // Keep the selected row stable while clicking and opening its context menu.
  // eslint-disable-next-line e2e/prefer-typed-api -- the runtime test API (@lvce-editor/server 0.128.9) has no ProcessExplorer.setUpdateInterval
  await Command.execute('ProcessExplorer.setUpdateInterval', -1)
  try {
    await ProcessExplorer.refresh()
    // The server also mentions the entry point in its --process-explorer flag.
    const processExplorerProcess = Locator('.ProcessExplorerRow[title*="processExplorerMain.ts"]:not([title*="--process-explorer="])')
    await expect(processExplorerProcess).toBeVisible()

    // act
    const { uid } = await ComponentState.getComponent('ProcessExplorer')
    const { visibleProcesses } = await ComponentState.getState<{
      visibleProcesses: readonly { cmd: string }[]
    }>(uid)
    const processIndex = visibleProcesses.findIndex(({ cmd }) => cmd.includes('processExplorerMain.ts') && !cmd.includes('--process-explorer='))
    if (processIndex === -1) {
      throw new Error('Process Explorer backend row is missing')
    }
    await ProcessExplorer.clickRow(processIndex)
    const focusedProcessExplorerProcess = Locator('.ProcessExplorerRowFocused[title*="processExplorerMain.ts"]:not([title*="--process-explorer="])')
    await expect(focusedProcessExplorerProcess).toBeVisible()
    // Windows WebKit cannot render this menu because it lacks OffscreenCanvas.
    if (typeof OffscreenCanvas === 'undefined') {
      await Command.execute('ProcessExplorer.killProcess')
    } else {
      await Command.execute('ProcessExplorer.handleContextMenu')
      const killProcess = Locator('.MenuItem', { hasText: 'Kill Process' })
      await expect(killProcess).toBeVisible()
      await ContextMenu.selectItem('Kill Process')
    }

    // assert
    const error = Locator('.ProcessExplorerError')
    const table = Locator('.ProcessExplorerTable')
    await expect(error).toBeVisible()
    await expect(table).toBeHidden()
    await expect(error).toContainText('Process explorer RPC connection was closed')
    const retry = Locator('.ProcessExplorerError button')
    await expect(retry).toHaveText('Retry connection')
    await Command.execute('ProcessExplorer.retry')
    await expect(error).toBeHidden()
    await expect(table).toBeVisible()
    await expect(processExplorerProcess).toBeVisible()
  } finally {
    // eslint-disable-next-line e2e/prefer-typed-api -- the runtime test API (@lvce-editor/server 0.128.9) has no ProcessExplorer.setUpdateInterval
    await Command.execute('ProcessExplorer.setUpdateInterval', 1000)
  }
}
