import type { VisibleProcess } from '../VisibleProcess/VisibleProcess.ts'

// focusedIndex is -1 when no row is focused and indexes from the UI can be stale, so the lookup can miss.
export const getVisibleProcess = (visibleProcesses: readonly VisibleProcess[], index: number): VisibleProcess | undefined => visibleProcesses[index]
