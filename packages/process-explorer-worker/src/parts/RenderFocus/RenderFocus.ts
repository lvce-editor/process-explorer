import { ViewletCommand } from '@lvce-editor/constants'
import type { ProcessExplorerState } from '../ProcessExplorerState/ProcessExplorerState.ts'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'

export const renderFocus = (
  oldState: ProcessExplorerState,
  newState: ProcessExplorerState,
): RenderCommand | readonly [] => {
  if (
    !newState.focused ||
    (oldState.focused && oldState.focusedIndex === newState.focusedIndex)
  ) {
    return []
  }
  if (newState.focusedIndex < 0) {
    return [ViewletCommand.FocusSelector, newState.uid, '.ProcessExplorerTable']
  }
  return [
    ViewletCommand.FocusSelector,
    newState.uid,
    `[data-index="${newState.focusedIndex}"]`,
  ]
}
