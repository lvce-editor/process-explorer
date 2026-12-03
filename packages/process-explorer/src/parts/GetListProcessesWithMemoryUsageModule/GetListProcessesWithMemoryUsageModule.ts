import type { PidMap } from '../PidMap/PidMap.ts'
import type {
  ProcessItem,
  ProcessItemWithDepth,
} from '../ProcessItem/ProcessItem.ts'
import * as IsWindows from '../IsWindows/IsWindows.ts'

export interface ListProcessesOptions {
  readonly electronPidMap?: PidMap | undefined
  readonly includeElectronData?: boolean
  readonly rootPid: number
}

export interface ListProcessesWithMemoryUsageModule {
  readonly listProcessesWithMemoryUsage: (
    options: ListProcessesOptions,
  ) => Promise<readonly ProcessItem[] | readonly ProcessItemWithDepth[]>
}

export const getModule = async (
  isWindows = IsWindows.isWindows,
): Promise<ListProcessesWithMemoryUsageModule> => {
  if (isWindows) {
    return import('../ListProcessesWithMemoryUsageWindows/ListProcessesWithMemoryUsageWindows.ts')
  }
  return import('../ListProcessesWithMemoryUsageUnix/ListProcessesWithMemoryUsageUnix.ts')
}
