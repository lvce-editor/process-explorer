import { beforeEach, expect, jest, test } from '@jest/globals'

beforeEach(() => {
  jest.resetAllMocks()
})

const getProcessList =
  jest.fn<
    (
      pid: number,
      callback: (list: readonly unknown[]) => void,
      flags: number,
    ) => void
  >()

jest.unstable_mockModule(
  '@vscode/windows-process-tree',
  () => ({
    getProcessList,
  }),
  { virtual: true },
)

const WindowsProcessTree =
  await import('../src/parts/WindowsProcessTree/WindowsProcessTree.ts')

test('getProcessList', async () => {
  getProcessList.mockImplementation(
    (
      pid: number,
      callback: (processList: readonly unknown[]) => void,
      flags: number,
    ): void => {
      callback([])
    },
  )
  const rootPid = 1
  const flags = 1
  expect(await WindowsProcessTree.getProcessList(rootPid, flags)).toEqual([])
})
