import { expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { ProcessExplorerState } from '../src/parts/ProcessExplorerState/ProcessExplorerState.ts'
import * as CopyProcess from '../src/parts/CopyProcess/CopyProcess.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as GetVisibleProcesses from '../src/parts/GetVisibleProcesses/GetVisibleProcesses.ts'

const processes = [
  {
    cmd: 'main',
    memory: 1,
    name: 'main',
    parentTreeId: 0,
    pid: 1,
    ppid: 0,
    source: 'local' as const,
    synthetic: false,
    treeId: 1,
  },
  {
    cmd: 'node child.js',
    memory: 1500,
    name: 'child',
    parentTreeId: 1,
    pid: 2,
    ppid: 1,
    source: 'local' as const,
    synthetic: false,
    treeId: 2,
  },
]

const createState = (focusedIndex: number): ProcessExplorerState => {
  return {
    ...createDefaultState(),
    focusedIndex,
    visibleProcesses: GetVisibleProcesses.getVisibleProcesses(processes, [], 1),
  }
}

test('copyProcess - focused process', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'ClipBoard.writeText': () => undefined,
  })
  const state = createState(1)
  const result = await CopyProcess.copyProcess(state)
  expect(result).toBe(state)
  expect(mockRpc.invocations).toStrictEqual([['ClipBoard.writeText', 'child\t2\t1.5 kB']])
})

test('copyProcess - explicit index', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'ClipBoard.writeText': () => undefined,
  })
  const state = createState(1)
  const result = await CopyProcess.copyProcess(state, 0)
  expect(result).toBe(state)
  expect(mockRpc.invocations).toStrictEqual([['ClipBoard.writeText', 'main\t1\t1 B']])
})

test('copyProcess - process group', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'ClipBoard.writeText': () => undefined,
  })
  const state = {
    ...createDefaultState(),
    focusedIndex: 0,
    visibleProcesses: [
      {
        cmd: 'Local',
        depth: 1,
        flags: 1,
        memory: 0,
        name: 'Local',
        parentTreeId: 0,
        pid: 0,
        ppid: 0,
        source: 'local' as const,
        synthetic: true as const,
        treeId: 0,
      },
    ],
  }
  await CopyProcess.copyProcess(state)
  expect(mockRpc.invocations).toStrictEqual([['ClipBoard.writeText', 'Local']])
})

test('copyProcess - missing process', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'ClipBoard.writeText': () => undefined,
  })
  const state = createState(99)
  const result = await CopyProcess.copyProcess(state)
  expect(result).toBe(state)
  expect(mockRpc.invocations).toStrictEqual([])
})
