import type { IProcessCpuInfo } from '@vscode/windows-process-tree'
import { beforeEach, expect, jest, test } from '@jest/globals'
import { VError } from '../src/parts/VError/VError.ts'

beforeEach(() => {
  jest.clearAllMocks()
})

const createPidMap = jest.fn((): Record<string, never> => {
  return {}
})

jest.unstable_mockModule('../src/parts/CreatePidMap/CreatePidMap.ts', () => ({
  createPidMap,
}))

const getProcessList =
  jest.fn<
    (
      pid: number,
      callback: (list: IProcessCpuInfo[] | undefined) => void,
    ) => void
  >()
const getProcessCpuUsage =
  jest.fn<
    (
      list: IProcessCpuInfo[],
      callback: (list: IProcessCpuInfo[]) => void,
    ) => void
  >()

jest.unstable_mockModule(
  '@vscode/windows-process-tree',
  () => {
    return {
      getProcessCpuUsage,
      getProcessList,
      ProcessDataFlag: {
        CommandLine: 1,
        Memory: 2,
      },
    }
  },
  { virtual: true },
)

const ListProcessesWithMemoryUsage =
  await import('../src/parts/ListProcessesWithMemoryUsageWindows/ListProcessesWithMemoryUsageWindows.js')
const ListProcessesWithMemoryUsageEntryPoint =
  await import('../src/parts/ListProcessesWithMemoryUsage/ListProcessesWithMemoryUsage.ts')

test('entry point delegates with explicit and default options on Windows', async () => {
  if (process.platform !== 'win32') {
    return
  }

  getProcessList.mockImplementation((rootPid, callback) => {
    callback([
      {
        commandLine: 'node',
        cpu: 0,
        memory: 1,
        name: 'node.exe',
        pid: rootPid,
        ppid: 0,
      },
    ])
  })
  getProcessCpuUsage.mockImplementation((list, callback) => {
    callback(list)
  })

  await expect(
    ListProcessesWithMemoryUsageEntryPoint.listProcessesWithMemoryUsage(
      123,
      false,
    ),
  ).resolves.toEqual([
    { cmd: 'node', memory: 1, name: 'node', pid: 123, ppid: 0 },
  ])
  await expect(
    ListProcessesWithMemoryUsageEntryPoint.listProcessesWithMemoryUsage(123),
  ).resolves.toEqual([
    { cmd: 'node', memory: 1, name: 'node', pid: 123, ppid: 0 },
  ])
})

test('listProcessesWithMemoryUsage', async () => {
  getProcessList.mockImplementation((rootPid, callback) => {
    callback([
      {
        commandLine:
          'C:\\Users\\test-user\\Documents\\app\\packages\\main-process\\node_modules\\electron\\dist\\electron.exe .',
        cpu: 0.19305019305019305,
        memory: 95_653_888,
        name: 'electron.exe',
        pid: 9176,
        ppid: 9256,
      },
      {
        commandLine:
          '"C:\\Users\\test-user\\Documents\\app\\packages\\main-process\\node_modules\\electron\\dist\\electron.exe" --type=gpu-process --user-data-dir="C:\\Users\\test-user\\AppData\\Roaming\\main-process" --gpu-preferences=UAAAAAAAAADgAAAYAAAAAAAAAAAAAAAAAABgAAAAAAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEgAAAAAAAAASAAAAAAAAAAYAAAAAgAAABAAAAAAAAAAGAAAAAAAAAAQAAAAAAAAAAAAAAAOAAAAEAAAAAAAAAABAAAADgAAAAgAAAAAAAAACAAAAAAAAAA= --mojo-platform-channel-handle=1628 --field-trial-handle=1380,i,10773524994372501887,514931115338394725,131072 --disable-features=SpareRendererForSitePerProcess,WinRetrieveSuggestionsOnlyOnDemand /prefetch:2',
        cpu: 0.19305019305019305,
        memory: 94_089_216,
        name: 'electron.exe',
        pid: 7004,
        ppid: 9176,
      },
      {
        commandLine:
          '"C:\\Users\\test-user\\Documents\\app\\packages\\main-process\\node_modules\\electron\\dist\\electron.exe" --type=utility --utility-sub-type=network.mojom.NetworkService --lang=en-US --service-sandbox-type=none --user-data-dir="C:\\Users\\test-user\\AppData\\Roaming\\main-process" --standard-schemes=lvce-oss --secure-schemes=lvce-oss --bypasscsp-schemes --cors-schemes --fetch-schemes=lvce-oss --service-worker-schemes --streaming-schemes=lvce-oss --mojo-platform-channel-handle=1832 --field-trial-handle=1380,i,10773524994372501887,514931115338394725,131072 --disable-features=SpareRendererForSitePerProcess,WinRetrieveSuggestionsOnlyOnDemand /prefetch:8',
        cpu: 0,
        memory: 43_425_792,
        name: 'electron.exe',
        pid: 5892,
        ppid: 9176,
      },
      {
        commandLine:
          '"C:\\Users\\test-user\\Documents\\app\\packages\\main-process\\node_modules\\electron\\dist\\electron.exe" --type=renderer --user-data-dir="C:\\Users\\test-user\\AppData\\Roaming\\main-process" --standard-schemes=lvce-oss --secure-schemes=lvce-oss --bypasscsp-schemes --cors-schemes --fetch-schemes=lvce-oss --service-worker-schemes --streaming-schemes=lvce-oss --app-path="C:\\Users\\test-user\\Documents\\app\\packages\\main-process" --enable-sandbox --lang=en-US --device-scale-factor=1 --num-raster-threads=4 --enable-main-frame-before-activation --renderer-client-id=4 --launch-time-ticks=3327042247 --mojo-platform-channel-handle=2184 --field-trial-handle=1380,i,10773524994372501887,514931115338394725,131072 --disable-features=SpareRendererForSitePerProcess,WinRetrieveSuggestionsOnlyOnDemand /prefetch:1',
        cpu: 0,
        memory: 83_259_392,
        name: 'electron.exe',
        pid: 11_608,
        ppid: 9176,
      },
      {
        commandLine:
          'C:\\Users\\test-user\\Documents\\app\\packages\\main-process\\node_modules\\electron\\dist\\electron.exe --experimental-json-modules --max-old-space-size=60 --enable-source-maps C:\\Users\\test-user\\Documents\\app\\packages\\extension-host\\src\\extensionHostMain.js',
        cpu: 0,
        memory: 75_100_160,
        name: 'electron.exe',
        pid: 9612,
        ppid: 9176,
      },
      {
        commandLine:
          '"C:\\Users\\test-user\\Documents\\app\\packages\\main-process\\node_modules\\electron\\dist\\electron.exe" --type=renderer --user-data-dir="C:\\Users\\test-user\\AppData\\Roaming\\main-process" --standard-schemes=lvce-oss --secure-schemes=lvce-oss --bypasscsp-schemes --cors-schemes --fetch-schemes=lvce-oss --service-worker-schemes --streaming-schemes=lvce-oss --app-path="C:\\Users\\test-user\\Documents\\app\\packages\\main-process" --enable-sandbox --lang=en-US --device-scale-factor=1 --num-raster-threads=4 --enable-main-frame-before-activation --renderer-client-id=5 --launch-time-ticks=3330732877 --mojo-platform-channel-handle=3216 --field-trial-handle=1380,i,10773524994372501887,514931115338394725,131072 --disable-features=SpareRendererForSitePerProcess,WinRetrieveSuggestionsOnlyOnDemand /prefetch:1',
        cpu: 0.3861003861003861,
        memory: 73_048_064,
        name: 'electron.exe',
        pid: 2000,
        ppid: 9176,
      },
    ])
  })
  getProcessCpuUsage.mockImplementation((list, callback) => {
    callback([
      {
        commandLine:
          'C:\\Users\\test-user\\Documents\\app\\packages\\main-process\\node_modules\\electron\\dist\\electron.exe .',
        cpu: 0.19305019305019305,
        memory: 95_653_888,
        name: 'electron.exe',
        pid: 9176,
        ppid: 9256,
      },
      {
        commandLine:
          '"C:\\Users\\test-user\\Documents\\app\\packages\\main-process\\node_modules\\electron\\dist\\electron.exe" --type=gpu-process --user-data-dir="C:\\Users\\test-user\\AppData\\Roaming\\main-process" --gpu-preferences=UAAAAAAAAADgAAAYAAAAAAAAAAAAAAAAAABgAAAAAAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEgAAAAAAAAASAAAAAAAAAAYAAAAAgAAABAAAAAAAAAAGAAAAAAAAAAQAAAAAAAAAAAAAAAOAAAAEAAAAAAAAAABAAAADgAAAAgAAAAAAAAACAAAAAAAAAA= --mojo-platform-channel-handle=1628 --field-trial-handle=1380,i,10773524994372501887,514931115338394725,131072 --disable-features=SpareRendererForSitePerProcess,WinRetrieveSuggestionsOnlyOnDemand /prefetch:2',
        cpu: 0.19305019305019305,
        memory: 94_089_216,
        name: 'electron.exe',
        pid: 7004,
        ppid: 9176,
      },
      {
        commandLine:
          '"C:\\Users\\test-user\\Documents\\app\\packages\\main-process\\node_modules\\electron\\dist\\electron.exe" --type=utility --utility-sub-type=network.mojom.NetworkService --lang=en-US --service-sandbox-type=none --user-data-dir="C:\\Users\\test-user\\AppData\\Roaming\\main-process" --standard-schemes=lvce-oss --secure-schemes=lvce-oss --bypasscsp-schemes --cors-schemes --fetch-schemes=lvce-oss --service-worker-schemes --streaming-schemes=lvce-oss --mojo-platform-channel-handle=1832 --field-trial-handle=1380,i,10773524994372501887,514931115338394725,131072 --disable-features=SpareRendererForSitePerProcess,WinRetrieveSuggestionsOnlyOnDemand /prefetch:8',
        cpu: 0,
        memory: 43_425_792,
        name: 'electron.exe',
        pid: 5892,
        ppid: 9176,
      },
      {
        commandLine:
          '"C:\\Users\\test-user\\Documents\\app\\packages\\main-process\\node_modules\\electron\\dist\\electron.exe" --type=renderer --user-data-dir="C:\\Users\\test-user\\AppData\\Roaming\\main-process" --standard-schemes=lvce-oss --secure-schemes=lvce-oss --bypasscsp-schemes --cors-schemes --fetch-schemes=lvce-oss --service-worker-schemes --streaming-schemes=lvce-oss --app-path="C:\\Users\\test-user\\Documents\\app\\packages\\main-process" --enable-sandbox --lang=en-US --device-scale-factor=1 --num-raster-threads=4 --enable-main-frame-before-activation --renderer-client-id=4 --launch-time-ticks=3327042247 --mojo-platform-channel-handle=2184 --field-trial-handle=1380,i,10773524994372501887,514931115338394725,131072 --disable-features=SpareRendererForSitePerProcess,WinRetrieveSuggestionsOnlyOnDemand /prefetch:1',
        cpu: 0,
        memory: 83_259_392,
        name: 'electron.exe',
        pid: 11_608,
        ppid: 9176,
      },
      {
        commandLine:
          'C:\\Users\\test-user\\Documents\\app\\packages\\main-process\\node_modules\\electron\\dist\\electron.exe --experimental-json-modules --max-old-space-size=60 --enable-source-maps C:\\Users\\test-user\\Documents\\app\\packages\\extension-host\\src\\extensionHostMain.js',
        cpu: 0,
        memory: 75_100_160,
        name: 'electron.exe',
        pid: 9612,
        ppid: 9176,
      },
      {
        commandLine:
          '"C:\\Users\\test-user\\Documents\\app\\packages\\main-process\\node_modules\\electron\\dist\\electron.exe" --type=renderer --user-data-dir="C:\\Users\\test-user\\AppData\\Roaming\\main-process" --standard-schemes=lvce-oss --secure-schemes=lvce-oss --bypasscsp-schemes --cors-schemes --fetch-schemes=lvce-oss --service-worker-schemes --streaming-schemes=lvce-oss --app-path="C:\\Users\\test-user\\Documents\\app\\packages\\main-process" --enable-sandbox --lang=en-US --device-scale-factor=1 --num-raster-threads=4 --enable-main-frame-before-activation --renderer-client-id=5 --launch-time-ticks=3330732877 --mojo-platform-channel-handle=3216 --field-trial-handle=1380,i,10773524994372501887,514931115338394725,131072 --disable-features=SpareRendererForSitePerProcess,WinRetrieveSuggestionsOnlyOnDemand /prefetch:1',
        cpu: 0.3861003861003861,
        memory: 73_048_064,
        name: 'electron.exe',
        pid: 2000,
        ppid: 9176,
      },
    ])
  })
  expect(
    await ListProcessesWithMemoryUsage.listProcessesWithMemoryUsage({
      rootPid: 25_666,
    }),
  ).toEqual([
    {
      cmd: 'C:\\Users\\test-user\\Documents\\app\\packages\\main-process\\node_modules\\electron\\dist\\electron.exe .',
      memory: 95_653_888,
      name: 'C:\\Users\\test-user\\Documents\\app\\packages\\main-process\\node_modules\\electron\\dist\\electron.exe .',
      pid: 9176,
      ppid: 9256,
    },
    {
      cmd: '"C:\\Users\\test-user\\Documents\\app\\packages\\main-process\\node_modules\\electron\\dist\\electron.exe" --type=gpu-process --user-data-dir="C:\\Users\\test-user\\AppData\\Roaming\\main-process" --gpu-preferences=UAAAAAAAAADgAAAYAAAAAAAAAAAAAAAAAABgAAAAAAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEgAAAAAAAAASAAAAAAAAAAYAAAAAgAAABAAAAAAAAAAGAAAAAAAAAAQAAAAAAAAAAAAAAAOAAAAEAAAAAAAAAABAAAADgAAAAgAAAAAAAAACAAAAAAAAAA= --mojo-platform-channel-handle=1628 --field-trial-handle=1380,i,10773524994372501887,514931115338394725,131072 --disable-features=SpareRendererForSitePerProcess,WinRetrieveSuggestionsOnlyOnDemand /prefetch:2',
      memory: 94_089_216,
      name: '"C:\\Users\\test-user\\Documents\\app\\packages\\main-process\\node_modules\\electron\\dist\\electron.exe" --type=gpu-process --user-data-dir="C:\\Users\\test-user\\AppData\\Roaming\\main-process" --gpu-preferences=UAAAAAAAAADgAAAYAAAAAAAAAAAAAAAAAABgAAAAAAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEgAAAAAAAAASAAAAAAAAAAYAAAAAgAAABAAAAAAAAAAGAAAAAAAAAAQAAAAAAAAAAAAAAAOAAAAEAAAAAAAAAABAAAADgAAAAgAAAAAAAAACAAAAAAAAAA= --mojo-platform-channel-handle=1628 --field-trial-handle=1380,i,10773524994372501887,514931115338394725,131072 --disable-features=SpareRendererForSitePerProcess,WinRetrieveSuggestionsOnlyOnDemand /prefetch:2',
      pid: 7004,
      ppid: 9176,
    },
    {
      cmd: '"C:\\Users\\test-user\\Documents\\app\\packages\\main-process\\node_modules\\electron\\dist\\electron.exe" --type=utility --utility-sub-type=network.mojom.NetworkService --lang=en-US --service-sandbox-type=none --user-data-dir="C:\\Users\\test-user\\AppData\\Roaming\\main-process" --standard-schemes=lvce-oss --secure-schemes=lvce-oss --bypasscsp-schemes --cors-schemes --fetch-schemes=lvce-oss --service-worker-schemes --streaming-schemes=lvce-oss --mojo-platform-channel-handle=1832 --field-trial-handle=1380,i,10773524994372501887,514931115338394725,131072 --disable-features=SpareRendererForSitePerProcess,WinRetrieveSuggestionsOnlyOnDemand /prefetch:8',
      memory: 43_425_792,
      name: '"C:\\Users\\test-user\\Documents\\app\\packages\\main-process\\node_modules\\electron\\dist\\electron.exe" --type=utility --utility-sub-type=network.mojom.NetworkService --lang=en-US --service-sandbox-type=none --user-data-dir="C:\\Users\\test-user\\AppData\\Roaming\\main-process" --standard-schemes=lvce-oss --secure-schemes=lvce-oss --bypasscsp-schemes --cors-schemes --fetch-schemes=lvce-oss --service-worker-schemes --streaming-schemes=lvce-oss --mojo-platform-channel-handle=1832 --field-trial-handle=1380,i,10773524994372501887,514931115338394725,131072 --disable-features=SpareRendererForSitePerProcess,WinRetrieveSuggestionsOnlyOnDemand /prefetch:8',
      pid: 5892,
      ppid: 9176,
    },
    {
      cmd: '"C:\\Users\\test-user\\Documents\\app\\packages\\main-process\\node_modules\\electron\\dist\\electron.exe" --type=renderer --user-data-dir="C:\\Users\\test-user\\AppData\\Roaming\\main-process" --standard-schemes=lvce-oss --secure-schemes=lvce-oss --bypasscsp-schemes --cors-schemes --fetch-schemes=lvce-oss --service-worker-schemes --streaming-schemes=lvce-oss --app-path="C:\\Users\\test-user\\Documents\\app\\packages\\main-process" --enable-sandbox --lang=en-US --device-scale-factor=1 --num-raster-threads=4 --enable-main-frame-before-activation --renderer-client-id=4 --launch-time-ticks=3327042247 --mojo-platform-channel-handle=2184 --field-trial-handle=1380,i,10773524994372501887,514931115338394725,131072 --disable-features=SpareRendererForSitePerProcess,WinRetrieveSuggestionsOnlyOnDemand /prefetch:1',
      memory: 83_259_392,
      name: '"C:\\Users\\test-user\\Documents\\app\\packages\\main-process\\node_modules\\electron\\dist\\electron.exe" --type=renderer --user-data-dir="C:\\Users\\test-user\\AppData\\Roaming\\main-process" --standard-schemes=lvce-oss --secure-schemes=lvce-oss --bypasscsp-schemes --cors-schemes --fetch-schemes=lvce-oss --service-worker-schemes --streaming-schemes=lvce-oss --app-path="C:\\Users\\test-user\\Documents\\app\\packages\\main-process" --enable-sandbox --lang=en-US --device-scale-factor=1 --num-raster-threads=4 --enable-main-frame-before-activation --renderer-client-id=4 --launch-time-ticks=3327042247 --mojo-platform-channel-handle=2184 --field-trial-handle=1380,i,10773524994372501887,514931115338394725,131072 --disable-features=SpareRendererForSitePerProcess,WinRetrieveSuggestionsOnlyOnDemand /prefetch:1',
      pid: 11_608,
      ppid: 9176,
    },
    {
      cmd: 'C:\\Users\\test-user\\Documents\\app\\packages\\main-process\\node_modules\\electron\\dist\\electron.exe --experimental-json-modules --max-old-space-size=60 --enable-source-maps C:\\Users\\test-user\\Documents\\app\\packages\\extension-host\\src\\extensionHostMain.js',
      memory: 75_100_160,
      name: 'C:\\Users\\test-user\\Documents\\app\\packages\\main-process\\node_modules\\electron\\dist\\electron.exe --experimental-json-modules --max-old-space-size=60 --enable-source-maps C:\\Users\\test-user\\Documents\\app\\packages\\extension-host\\src\\extensionHostMain.js',
      pid: 9612,
      ppid: 9176,
    },
    {
      cmd: '"C:\\Users\\test-user\\Documents\\app\\packages\\main-process\\node_modules\\electron\\dist\\electron.exe" --type=renderer --user-data-dir="C:\\Users\\test-user\\AppData\\Roaming\\main-process" --standard-schemes=lvce-oss --secure-schemes=lvce-oss --bypasscsp-schemes --cors-schemes --fetch-schemes=lvce-oss --service-worker-schemes --streaming-schemes=lvce-oss --app-path="C:\\Users\\test-user\\Documents\\app\\packages\\main-process" --enable-sandbox --lang=en-US --device-scale-factor=1 --num-raster-threads=4 --enable-main-frame-before-activation --renderer-client-id=5 --launch-time-ticks=3330732877 --mojo-platform-channel-handle=3216 --field-trial-handle=1380,i,10773524994372501887,514931115338394725,131072 --disable-features=SpareRendererForSitePerProcess,WinRetrieveSuggestionsOnlyOnDemand /prefetch:1',
      memory: 73_048_064,
      name: '"C:\\Users\\test-user\\Documents\\app\\packages\\main-process\\node_modules\\electron\\dist\\electron.exe" --type=renderer --user-data-dir="C:\\Users\\test-user\\AppData\\Roaming\\main-process" --standard-schemes=lvce-oss --secure-schemes=lvce-oss --bypasscsp-schemes --cors-schemes --fetch-schemes=lvce-oss --service-worker-schemes --streaming-schemes=lvce-oss --app-path="C:\\Users\\test-user\\Documents\\app\\packages\\main-process" --enable-sandbox --lang=en-US --device-scale-factor=1 --num-raster-threads=4 --enable-main-frame-before-activation --renderer-client-id=5 --launch-time-ticks=3330732877 --mojo-platform-channel-handle=3216 --field-trial-handle=1380,i,10773524994372501887,514931115338394725,131072 --disable-features=SpareRendererForSitePerProcess,WinRetrieveSuggestionsOnlyOnDemand /prefetch:1',
      pid: 2000,
      ppid: 9176,
    },
  ])
  expect(createPidMap).toHaveBeenCalledTimes(1)
})

test('listProcessesWithMemoryUsage - without electron data', async () => {
  const processList = [
    {
      commandLine:
        '"C:\\Users\\test-user\\Documents\\app\\packages\\main-process\\node_modules\\electron\\dist\\electron.exe" --type=gpu-process /prefetch:2',
      cpu: 0.19305019305019305,
      memory: 94_089_216,
      name: 'electron.exe',
      pid: 7004,
      ppid: 9176,
    },
  ]
  getProcessList.mockImplementation((rootPid, callback) => {
    callback(processList)
  })
  getProcessCpuUsage.mockImplementation((list, callback) => {
    callback(list)
  })

  await expect(
    ListProcessesWithMemoryUsage.listProcessesWithMemoryUsage({
      includeElectronData: false,
      rootPid: 25_666,
    }),
  ).resolves.toEqual([
    {
      cmd: '"C:\\Users\\test-user\\Documents\\app\\packages\\main-process\\node_modules\\electron\\dist\\electron.exe" --type=gpu-process /prefetch:2',
      memory: 94_089_216,
      name: '"C:\\Users\\test-user\\Documents\\app\\packages\\main-process\\node_modules\\electron\\dist\\electron.exe" --type=gpu-process /prefetch:2',
      pid: 7004,
      ppid: 9176,
    },
  ])
  expect(createPidMap).not.toHaveBeenCalled()
})

test('listProcessesWithMemoryUsage - with provided electron pid map', async () => {
  const processList = [
    {
      commandLine: 'electron --type=utility',
      cpu: 0,
      memory: 1,
      name: 'electron.exe',
      pid: 7004,
      ppid: 9176,
    },
  ]
  getProcessList.mockImplementation((rootPid, callback) => {
    callback(processList)
  })
  getProcessCpuUsage.mockImplementation((list, callback) => {
    callback(list)
  })

  await expect(
    ListProcessesWithMemoryUsage.listProcessesWithMemoryUsage({
      electronPidMap: {
        7004: 'shared-process',
      },
      includeElectronData: false,
      rootPid: 25_666,
    }),
  ).resolves.toEqual([
    {
      cmd: 'electron --type=utility',
      memory: 1,
      name: 'electron --type=utility',
      pid: 7004,
      ppid: 9176,
    },
  ])
  expect(createPidMap).not.toHaveBeenCalled()
})

test('listProcessesWithMemoryUsage - error - rootPid not found', async () => {
  getProcessList.mockImplementation((rootPid, callback) => {
    callback(undefined)
  })
  await expect(
    ListProcessesWithMemoryUsage.listProcessesWithMemoryUsage({
      rootPid: 25_666,
    }),
  ).rejects.toThrow(
    new VError('Failed to list processes: Root process 25666 not found'),
  )
})
