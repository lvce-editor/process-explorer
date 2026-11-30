import type { VisibleProcess } from '../VisibleProcess/VisibleProcess.ts'
import { unique } from '../Unique/Unique.ts'

const compareNumber = (a: number, b: number): number => {
  return a - b
}

const getDepth = (process: VisibleProcess): number => {
  return process.depth
}

export const getUniqueIndents = (
  visibleProcesses: readonly VisibleProcess[],
  previous: readonly number[],
): readonly number[] => {
  const depths = visibleProcesses.map(getDepth)
  const uniqueDepths = unique(depths)
  const next = uniqueDepths.toSorted(compareNumber)
  if (
    previous.length === next.length &&
    previous.every((depth, index) => depth === next[index])
  ) {
    return previous
  }
  return next
}
