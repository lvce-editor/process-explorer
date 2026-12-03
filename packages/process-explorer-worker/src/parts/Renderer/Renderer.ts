import type { ProcessExplorerState } from '../ProcessExplorerState/ProcessExplorerState.ts'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'

export interface Renderer {
  (
    oldState: ProcessExplorerState,
    newState: ProcessExplorerState,
  ): RenderCommand | readonly []
}
