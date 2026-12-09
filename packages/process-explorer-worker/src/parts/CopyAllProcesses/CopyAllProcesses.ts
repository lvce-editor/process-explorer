import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { ProcessExplorerState } from '../ProcessExplorerState/ProcessExplorerState.ts'
import * as GetProcessText from '../GetProcessText/GetProcessText.ts'

export const copyAllProcesses = async (
  state: ProcessExplorerState,
): Promise<ProcessExplorerState> => {
  const { visibleProcesses } = state
  await RendererWorker.writeClipBoardText(
    GetProcessText.getProcessListText(visibleProcesses),
  )
  return state
}
