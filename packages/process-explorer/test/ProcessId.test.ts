import type { IProcessInfo } from '@vscode/windows-process-tree'
import { afterEach, beforeEach, expect, jest, test } from '@jest/globals'

type ExecFileCallback = (
  error: Error | null,
  result?: { readonly stdout: string },
) => void

const execFile =
  jest.fn<
    (
      command: string,
      args: readonly string[],
      callback: ExecFileCallback,
    ) => void
  >()

const getProcessList =
  jest.fn<(pid: number, flags: number) => Promise<IProcessInfo[] | undefined>>()

jest.unstable_mockModule('node:child_process', () => ({
  execFile,
}))
jest.unstable_mockModule(
  '../src/parts/GetWindowsProcessList/GetWindowsProcessList.ts',
  () => ({ getProcessList }),
)

const ProcessId = await import('../src/parts/ProcessId/ProcessId.ts')
const { platform: originalPlatform } = process

const setPlatform = (platform: NodeJS.Platform): void => {
  Object.defineProperty(process, 'platform', { value: platform })
}

beforeEach(() => {
  jest.clearAllMocks()
  setPlatform('linux')
})

afterEach(() => {
  setPlatform(originalPlatform)
})

test('getMainProcessId - default returns parent process id', async () => {
  expect(await ProcessId.getMainProcessId()).toBe(process.ppid)
})

test('getMainProcessId - remote returns grandparent process id', async () => {
  execFile.mockImplementation((_command, _args, callback) => {
    callback(null, { stdout: String(process.ppid) })
  })
  expect(
    await ProcessId.getMainProcessId({
      childProcessId: process.pid,
      includeElectronData: false,
    }),
  ).toBe(process.ppid)
})

test('getMainProcessId - remote falls back to parent process id when lookup fails', async () => {
  execFile.mockImplementation((_command, _args, callback) => {
    callback(new Error('lookup failed'))
  })
  expect(
    await ProcessId.getMainProcessId({
      childProcessId: Number.MAX_SAFE_INTEGER,
      includeElectronData: false,
    }),
  ).toBe(process.ppid)
})

test.each(['', '0', '-1', 'not-a-pid', 'Infinity'])(
  'getMainProcessId - remote falls back when parent lookup returns %j',
  async (stdout) => {
    execFile.mockImplementation((_command, _args, callback) => {
      callback(null, { stdout })
    })
    expect(
      await ProcessId.getMainProcessId({ includeElectronData: false }),
    ).toBe(process.ppid)
  },
)

test('getMainProcessId - remote uses its own root instead of the local parent', async () => {
  const remoteRootPid = process.ppid + 100
  execFile.mockImplementation((_command, _args, callback) => {
    callback(null, { stdout: `  ${remoteRootPid}\n` })
  })
  expect(
    await ProcessId.getMainProcessId({
      childProcessId: 42,
      includeElectronData: false,
    }),
  ).toBe(remoteRootPid)
  expect(execFile).toHaveBeenCalledWith(
    'ps',
    ['-o', 'ppid=', '-p', '42'],
    expect.any(Function),
  )
})

test('getMainProcessId - Windows remote gets its root from the process tree', async () => {
  setPlatform('win32')
  getProcessList.mockResolvedValue([{ name: 'node.exe', pid: 42, ppid: 41 }])

  await expect(
    ProcessId.getMainProcessId({
      childProcessId: 42,
      includeElectronData: false,
    }),
  ).resolves.toBe(41)
  expect(getProcessList).toHaveBeenCalledWith(42, 3)
  expect(execFile).not.toHaveBeenCalled()
})

test.each([
  { description: 'missing snapshot', processes: undefined },
  { description: 'empty snapshot', processes: [] },
  {
    description: 'missing parent PID',
    processes: [{ name: 'node.exe', pid: 42, ppid: 0 }],
  },
])(
  'getMainProcessId - Windows remote falls back for $description',
  async ({ processes }) => {
    setPlatform('win32')
    getProcessList.mockResolvedValue(processes)

    await expect(
      ProcessId.getMainProcessId({
        childProcessId: 42,
        includeElectronData: false,
      }),
    ).resolves.toBe(process.ppid)
  },
)
