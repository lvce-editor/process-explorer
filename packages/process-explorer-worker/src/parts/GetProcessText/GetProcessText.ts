import type { VisibleProcess } from '../VisibleProcess/VisibleProcess.ts'
import * as FormatMemory from '../FormatMemory/FormatMemory.ts'

const headerText = ['Name', 'PID', 'Memory'].join('\t')

export const getProcessText = (process: VisibleProcess): string => {
  if (process.synthetic) {
    return process.name
  }
  return [
    process.name,
    String(process.pid),
    FormatMemory.formatMemory(process.memory),
  ].join('\t')
}

export const getProcessListText = (
  visibleProcesses: readonly VisibleProcess[],
): string => {
  return [headerText, ...visibleProcesses.map(getProcessText)].join('\n')
}
