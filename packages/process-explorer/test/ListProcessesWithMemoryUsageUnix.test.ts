import { beforeEach, expect, jest, test } from '@jest/globals'

beforeEach(() => {
  jest.clearAllMocks()
})

type ExecFileCallback = (error: Error | null, output?: { stdout: string }) => void
const execFile = jest.fn<(command: string, args: readonly string[], callback: ExecFileCallback) => void>(() => {
  throw new Error('not implemented')
})
jest.unstable_mockModule('node:child_process', () => ({ execFile }))

jest.unstable_mockModule('../src/parts/IsMacos/IsMacos.ts', () => ({
  isMacOs: true,
}))

jest.unstable_mockModule('node:path', () => ({
  join: (...parts: readonly unknown[]): string => {
    return parts.join('/')
  },
}))

const readFile = jest.fn<() => Promise<string>>(async () => {
  throw new Error('not implemented')
})
jest.unstable_mockModule('node:fs/promises', () => ({
  readdir: jest.fn(() => []),
  readFile,
}))

const createPidMap = jest.fn((): Record<string, never> => {
  return {}
})

jest.unstable_mockModule('../src/parts/CreatePidMap/CreatePidMap.js', () => ({
  createPidMap,
}))

const ListProcessesWithMemoryUsage = await import('../src/parts/ListProcessesWithMemoryUsageUnix/ListProcessesWithMemoryUsageUnix.js')

test('listProcessesWithMemoryUsage', async () => {
  execFile.mockImplementation((command, args, callback) => {
    callback(null, {
      stdout: `1       0  0.0  4096 /sbin/init splash
2127    1442  0.0  8092 /usr/libexec/gsd-keyboard
2130    1442  0.0  8092 /usr/libexec/gsd-media-keys
2133    1442  0.0  8092 /usr/libexec/gsd-power
2134    1442  0.0  8092 /usr/libexec/gsd-print-notifications
2135    1442  0.0  8092 /usr/libexec/gsd-rfkill
2136    1442  0.0  8092 /usr/libexec/gsd-screensaver-proxy
2138    1442  0.0  8092 /usr/libexec/gsd-sharing
`,
    })
  })
  readFile.mockResolvedValue('41700 2023 1199 224 0 5027 0')
  expect(
    await ListProcessesWithMemoryUsage.listProcessesWithMemoryUsage({
      rootPid: 1442,
    }),
  ).toStrictEqual([
    {
      cmd: '/usr/libexec/gsd-keyboard',
      depth: 1,
      memory: 8_286_208,
      name: '/usr/libexec/gsd-keyboard',
      pid: 2127,
      ppid: 1442,
    },
    {
      cmd: '/usr/libexec/gsd-media-keys',
      depth: 1,
      memory: 8_286_208,
      name: '/usr/libexec/gsd-media-keys',
      pid: 2130,
      ppid: 1442,
    },
    {
      cmd: '/usr/libexec/gsd-power',
      depth: 1,
      memory: 8_286_208,
      name: '/usr/libexec/gsd-power',
      pid: 2133,
      ppid: 1442,
    },
    {
      cmd: '/usr/libexec/gsd-print-notifications',
      depth: 1,
      memory: 8_286_208,
      name: '/usr/libexec/gsd-print-notifications',
      pid: 2134,
      ppid: 1442,
    },
    {
      cmd: '/usr/libexec/gsd-rfkill',
      depth: 1,
      memory: 8_286_208,
      name: '/usr/libexec/gsd-rfkill',
      pid: 2135,
      ppid: 1442,
    },
    {
      cmd: '/usr/libexec/gsd-screensaver-proxy',
      depth: 1,
      memory: 8_286_208,
      name: '/usr/libexec/gsd-screensaver-proxy',
      pid: 2136,
      ppid: 1442,
    },
    {
      cmd: '/usr/libexec/gsd-sharing',
      depth: 1,
      memory: 8_286_208,
      name: '/usr/libexec/gsd-sharing',
      pid: 2138,
      ppid: 1442,
    },
  ])
  expect(createPidMap).toHaveBeenCalledTimes(1)
})

test('listProcessesWithMemoryUsage - without electron data', async () => {
  execFile.mockImplementation((command, args, callback) => {
    callback(null, {
      stdout: `1       0  0.0  4096 /sbin/init splash
2127    1442  0.0  8092 /usr/libexec/gsd-keyboard
`,
    })
  })
  readFile.mockResolvedValue('41700 2023 1199 224 0 5027 0')

  await expect(
    ListProcessesWithMemoryUsage.listProcessesWithMemoryUsage({
      includeElectronData: false,
      rootPid: 1442,
    }),
  ).resolves.toStrictEqual([
    {
      cmd: '/usr/libexec/gsd-keyboard',
      depth: 1,
      memory: 8_286_208,
      name: '/usr/libexec/gsd-keyboard',
      pid: 2127,
      ppid: 1442,
    },
  ])
  expect(createPidMap).not.toHaveBeenCalled()
})

test('listProcessesWithMemoryUsage - uses memory reported by ps', async () => {
  execFile.mockImplementation((command, args, callback) => {
    callback(null, {
      stdout: '2127    1442  0.0  8092 /usr/libexec/gsd-keyboard',
    })
  })
  readFile.mockImplementation(() => {
    throw new Error('statm should not be read')
  })

  await expect(
    ListProcessesWithMemoryUsage.listProcessesWithMemoryUsage({
      includeElectronData: false,
      rootPid: 2127,
    }),
  ).resolves.toStrictEqual([
    {
      cmd: '/usr/libexec/gsd-keyboard',
      depth: 1,
      memory: 8_286_208,
      name: '/usr/libexec/gsd-keyboard',
      pid: 2127,
      ppid: 1442,
    },
  ])
  expect(readFile).not.toHaveBeenCalled()
})

test('listProcessesWithMemoryUsage - with provided electron pid map', async () => {
  execFile.mockImplementation((command, args, callback) => {
    callback(null, {
      stdout: `1442       1  0.0  8092 electron
2127    1442  0.0  8092 electron --type=utility
`,
    })
  })
  readFile.mockResolvedValue('41700 2023 1199 224 0 5027 0')

  await expect(
    ListProcessesWithMemoryUsage.listProcessesWithMemoryUsage({
      electronPidMap: {
        2127: 'shared-process',
      },
      includeElectronData: false,
      rootPid: 1442,
    }),
  ).resolves.toStrictEqual([
    {
      cmd: 'electron',
      depth: 1,
      memory: 8_286_208,
      name: 'electron',
      pid: 1442,
      ppid: 1,
    },
    {
      cmd: 'electron --type=utility',
      depth: 2,
      memory: 8_286_208,
      name: 'electron --type=utility',
      pid: 2127,
      ppid: 1442,
    },
  ])
  expect(createPidMap).not.toHaveBeenCalled()
})

test('listProcessesWithMemoryUsage - bug with parsing this specific line', async () => {
  execFile.mockImplementation((command, args, callback) => {
    callback(null, {
      stdout:
        ' 25666   24775  131  8092 /snap/code/97/usr/share/code/code --ms-enable-electron-run-as-node --max-old-space-size=3072 /snap/code/97/usr/share/code/resources/app/extensions/node_modules/typescript/lib/tsserver.js --useInferredProjectPerProjectRoot --disableAutomaticTypingAcquisition --enableTelemetry --cancellationPipeName /tmp/vscode-typescript1000/25df66cb1c287c2f519c/tscancellation-9462d6e60479e4eb5d2f.tmp* --locale en --noGetErrOnBackgroundUpdate --validateDefaultNpmLocation --useNodeIpc',
    })
  })
  readFile.mockResolvedValue('41700 2023 1199 224 0 5027 0')
  expect(
    await ListProcessesWithMemoryUsage.listProcessesWithMemoryUsage({
      rootPid: 25_666,
    }),
  ).toStrictEqual([
    {
      cmd: '/snap/code/97/usr/share/code/code --ms-enable-electron-run-as-node --max-old-space-size=3072 /snap/code/97/usr/share/code/resources/app/extensions/node_modules/typescript/lib/tsserver.js --useInferredProjectPerProjectRoot --disableAutomaticTypingAcquisition --enableTelemetry --cancellationPipeName /tmp/vscode-typescript1000/25df66cb1c287c2f519c/tscancellation-9462d6e60479e4eb5d2f.tmp* --locale en --noGetErrOnBackgroundUpdate --validateDefaultNpmLocation --useNodeIpc',
      depth: 1,
      memory: 8_286_208,
      name: '/snap/code/97/usr/share/code/code --ms-enable-electron-run-as-node --max-old-space-size=3072 /snap/code/97/usr/share/code/resources/app/extensions/node_modules/typescript/lib/tsserver.js --useInferredProjectPerProjectRoot --disableAutomaticTypingAcquisition --enableTelemetry --cancellationPipeName /tmp/vscode-typescript1000/25df66cb1c287c2f519c/tscancellation-9462d6e60479e4eb5d2f.tmp* --locale en --noGetErrOnBackgroundUpdate --validateDefaultNpmLocation --useNodeIpc',
      pid: 25_666,
      ppid: 24_775,
    },
  ])
})

test('listProcessesWithMemoryUsage - error - line could not be parsed', async () => {
  execFile.mockImplementation((command, args, callback) => {
    callback(null, { stdout: 'abc' })
  })
  await expect(ListProcessesWithMemoryUsage.listProcessesWithMemoryUsage({ rootPid: 1 })).rejects.toThrow(new Error('line could not be parsed: abc'))
})

test('listProcessesWithMemoryUsage - detect chrome devtools', async () => {
  execFile.mockImplementation((command, args, callback) => {
    callback(null, {
      stdout:
        ' 25666   24775  131  8092 /snap/code/97/usr/share/code/code --ms-enable-electron-run-as-node --max-old-space-size=3072 /snap/code/97/usr/share/code/resources/app/extensions/node_modules/typescript/lib/tsserver.js --useInferredProjectPerProjectRoot --disableAutomaticTypingAcquisition --enableTelemetry --cancellationPipeName /tmp/vscode-typescript1000/25df66cb1c287c2f519c/tscancellation-9462d6e60479e4eb5d2f.tmp* --locale en --noGetErrOnBackgroundUpdate --validateDefaultNpmLocation --useNodeIpc',
    })
  })
  readFile.mockResolvedValue('41700 2023 1199 224 0 5027 0')
  expect(
    await ListProcessesWithMemoryUsage.listProcessesWithMemoryUsage({
      rootPid: 25_666,
    }),
  ).toStrictEqual([
    {
      cmd: '/snap/code/97/usr/share/code/code --ms-enable-electron-run-as-node --max-old-space-size=3072 /snap/code/97/usr/share/code/resources/app/extensions/node_modules/typescript/lib/tsserver.js --useInferredProjectPerProjectRoot --disableAutomaticTypingAcquisition --enableTelemetry --cancellationPipeName /tmp/vscode-typescript1000/25df66cb1c287c2f519c/tscancellation-9462d6e60479e4eb5d2f.tmp* --locale en --noGetErrOnBackgroundUpdate --validateDefaultNpmLocation --useNodeIpc',
      depth: 1,
      memory: 8_286_208,
      name: '/snap/code/97/usr/share/code/code --ms-enable-electron-run-as-node --max-old-space-size=3072 /snap/code/97/usr/share/code/resources/app/extensions/node_modules/typescript/lib/tsserver.js --useInferredProjectPerProjectRoot --disableAutomaticTypingAcquisition --enableTelemetry --cancellationPipeName /tmp/vscode-typescript1000/25df66cb1c287c2f519c/tscancellation-9462d6e60479e4eb5d2f.tmp* --locale en --noGetErrOnBackgroundUpdate --validateDefaultNpmLocation --useNodeIpc',
      pid: 25_666,
      ppid: 24_775,
    },
  ])
})
