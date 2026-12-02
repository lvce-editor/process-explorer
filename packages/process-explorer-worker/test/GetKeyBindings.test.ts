import { expect, test } from '@jest/globals'
import { KeyCode, KeyModifier, WhenExpression } from '@lvce-editor/constants'
import * as GetKeyBindings from '../src/parts/GetKeyBindings/GetKeyBindings.ts'

test.each([
  [KeyCode.RightArrow, 'handleArrowRight'],
  [KeyCode.LeftArrow, 'handleArrowLeft'],
  [KeyCode.Home, 'focusFirst'],
  [KeyCode.End, 'focusLast'],
  [KeyCode.UpArrow, 'focusPrevious'],
  [KeyCode.DownArrow, 'focusNext'],
  [KeyModifier.CtrlCmd | KeyCode.LeftArrow, 'collapseAll'],
  [KeyModifier.CtrlCmd | KeyCode.RightArrow, 'expandAll'],
  [KeyCode.Enter, 'handleDoubleClick'],
  [KeyCode.Space, 'handleDoubleClick'],
  [KeyCode.ContextMenu, 'handleContextMenu'],
])('binds key %s to %s when Process Explorer is focused', (key, command) => {
  expect(GetKeyBindings.getKeyBindings()).toContainEqual({
    command: `ProcessExplorer.${command}`,
    key,
    when: WhenExpression.FocusExplorer,
  })
})
