// listProcesses windows implementation based on https://github.com/microsoft/vscode/blob/c0769274fa136b45799edeccc0d0a2f645b75caf/src/vs/base/node/ps.ts (License MIT)

import type { CompleteProcessInfo } from '../CompleteProcessInfo/CompleteProcessInfo.ts'
import type { PidMap } from '../PidMap/PidMap.ts'
import type { ProcessItem } from '../ProcessItem/ProcessItem.ts'
import * as AddWindowsProcessCpuUsage from '../AddWindowsProcessCpuUsage/AddWindowsProcessCpuUsage.ts'
import * as CreatePidMap from '../CreatePidMap/CreatePidMap.ts'
import * as GetWindowsProcessList from '../GetWindowsProcessList/GetWindowsProcessList.ts'
import * as ToResult from '../ToResult/ToResult.ts'
import { VError } from '../VError/VError.ts'
import * as WindowsProcessTreeDataFlag from '../WindowsProcessTreeDataFlag/WindowsProcessTreeDataFlag.ts'

export const listProcessesWithMemoryUsage = async (
  rootPid: number,
  includeElectronData = true,
  electronPidMap?: PidMap,
): Promise<readonly ProcessItem[]> => {
  const traceReconnect = process.env.PROCESS_EXPLORER_RECONNECT_TRACE === '1'
  if (traceReconnect) {
    console.error(
      `[process-explorer-request] ${Date.now()} ${process.pid} list-start ${rootPid}`,
    )
  }
  try {
    const processList = await GetWindowsProcessList.getProcessList(
      rootPid,
      WindowsProcessTreeDataFlag.CommandLine |
        WindowsProcessTreeDataFlag.Memory,
    )
    if (traceReconnect) {
      console.error(
        `[process-explorer-request] ${Date.now()} ${process.pid} tree-result ${processList?.length ?? 'missing'}`,
      )
    }
    if (!processList) {
      throw new VError(`Root process ${rootPid} not found`)
    }
    const pidMap =
      electronPidMap ??
      (includeElectronData ? await CreatePidMap.createPidMap() : {})
    const completeProcessList =
      await AddWindowsProcessCpuUsage.addCpuUsage(processList)
    const result = ToResult.toResult(
      completeProcessList as ReadonlyArray<Readonly<CompleteProcessInfo>>,
      rootPid,
      pidMap,
    )
    if (traceReconnect) {
      console.error(
        `[process-explorer-request] ${Date.now()} ${process.pid} list-result ${result.length}`,
      )
    }
    return result
  } catch (error) {
    if (traceReconnect) {
      console.error(
        `[process-explorer-request] ${Date.now()} ${process.pid} list-error`,
      )
    }
    throw new VError(error, `Failed to list processes`)
  }
}
