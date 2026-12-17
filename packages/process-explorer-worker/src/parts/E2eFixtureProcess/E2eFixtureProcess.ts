import type { ProcessExplorerState } from '../ProcessExplorerState/ProcessExplorerState.ts'
import * as ProcessExplorer from '../ProcessExplorer/ProcessExplorer.ts'

export const createE2eFixtureProcess = async (state: ProcessExplorerState, marker: string): Promise<ProcessExplorerState> => {
  const pid = await ProcessExplorer.invoke<number>('Process.createE2eFixtureProcess', marker)
  return {
    // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- test-only command run through wrapCommand, which commits the returned state
    ...state,
    rootPid: pid,
  }
}

export const disposeE2eFixtureProcess = async (_uid: number, pidOrMarker: number | string): Promise<void> => {
  await ProcessExplorer.invoke('Process.disposeE2eFixtureProcess', pidOrMarker)
}
