import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { ProcessExplorerState } from '../ProcessExplorerState/ProcessExplorerState.ts'
import * as GetProcessText from '../GetProcessText/GetProcessText.ts'

export const copyProcess = async (
  state: ProcessExplorerState,
  index: number | undefined = undefined,
): Promise<ProcessExplorerState> => {
  const { focusedIndex, visibleProcesses } = state
  const process = visibleProcesses[index ?? focusedIndex]
  if (!process) {
    return state
  }
  await RendererWorker.writeClipBoardText(
    GetProcessText.getProcessText(process),
  )
  return state
}
