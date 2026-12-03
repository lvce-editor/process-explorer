import type { PidMap } from '../PidMap/PidMap.ts'
import type {
  ProcessItem,
  ProcessItemWithDepth,
} from '../ProcessItem/ProcessItem.ts'
import * as GetListProcessesWithMemoryUsageModule from '../GetListProcessesWithMemoryUsageModule/GetListProcessesWithMemoryUsageModule.ts'

export const listProcessesWithMemoryUsage = async (
  rootPid: number,
  // eslint-disable-next-line unicorn/prefer-options-parameter -- Keep the process explorer RPC positional arguments.
  includeElectronData = true,
  pidMap?: PidMap,
): Promise<readonly ProcessItem[] | readonly ProcessItemWithDepth[]> => {
  const module = await GetListProcessesWithMemoryUsageModule.getModule()
  return module.listProcessesWithMemoryUsage({
    electronPidMap: pidMap,
    includeElectronData,
    rootPid,
  })
}
