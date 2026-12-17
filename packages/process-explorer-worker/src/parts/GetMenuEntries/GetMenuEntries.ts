import { MenuItemFlags } from '@lvce-editor/constants'
import type { MenuEntry } from '../MenuEntry/MenuEntry.ts'
import type { ProcessExplorerState } from '../ProcessExplorerState/ProcessExplorerState.ts'
import * as GetVisibleProcess from '../GetVisibleProcess/GetVisibleProcess.ts'
import * as IsDebuggable from '../IsDebuggable/IsDebuggable.ts'
import * as IsRendererProcess from '../IsRendererProcess/IsRendererProcess.ts'
import * as MenuEntrySeparator from '../MenuEntrySeparator/MenuEntrySeparator.ts'
import * as MenuItemLabels from '../MenuItemLabels/MenuItemLabels.ts'

const getCopyMenuEntries = (focusedIndex: number): readonly MenuEntry[] => {
  return [
    {
      args: [focusedIndex],
      command: 'ProcessExplorer.copy',
      flags: MenuItemFlags.None,
      id: 'copy',
      label: MenuItemLabels.Copy,
    },
    {
      command: 'ProcessExplorer.copyAll',
      flags: MenuItemFlags.None,
      id: 'copyAll',
      label: MenuItemLabels.CopyAll,
    },
  ]
}

export const getMenuEntries = (state: ProcessExplorerState): readonly MenuEntry[] => {
  const { focusedIndex, visibleProcesses } = state
  const process = GetVisibleProcess.getVisibleProcess(visibleProcesses, focusedIndex)
  if (!process) {
    return []
  }
  if (process.synthetic) {
    return getCopyMenuEntries(focusedIndex)
  }
  const menuEntries: MenuEntry[] = [
    {
      args: [focusedIndex],
      command: 'ProcessExplorer.killProcess',
      flags: MenuItemFlags.None,
      id: 'killProcess',
      label: MenuItemLabels.KillProcess,
    },
  ]
  const isDebuggable = IsDebuggable.isDebuggable(process.cmd)
  if (isDebuggable) {
    menuEntries.push({
      args: [focusedIndex],
      command: 'ProcessExplorer.debugProcess',
      flags: MenuItemFlags.None,
      id: 'debugProcess',
      label: MenuItemLabels.DebugProcess,
    })
  }
  const isRenderer = IsRendererProcess.isRendererProcess(process)
  if (isDebuggable || isRenderer) {
    menuEntries.push({
      args: [focusedIndex],
      command: 'ProcessExplorer.takeHeapSnapshot',
      flags: MenuItemFlags.None,
      id: 'takeHeapSnapshot',
      label: isRenderer ? MenuItemLabels.TakeRendererHeapSnapshot : MenuItemLabels.TakeHeapSnapshot,
    })
  }
  if (isRenderer) {
    menuEntries.push({
      args: [focusedIndex],
      command: 'ProcessExplorer.showWorkers',
      flags: MenuItemFlags.None,
      id: 'showWorkers',
      label: MenuItemLabels.ShowWorkers,
    })
  }
  menuEntries.push(MenuEntrySeparator.menuEntrySeparator, ...getCopyMenuEntries(focusedIndex))
  return menuEntries
}
