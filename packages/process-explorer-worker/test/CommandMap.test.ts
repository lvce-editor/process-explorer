import { expect, test } from '@jest/globals'
import * as CommandMap from '../src/parts/CommandMap/CommandMap.ts'

test('commandMap exposes context menu commands', () => {
  expect(CommandMap.commandMap['ProcessExplorer.getMenuEntries']).toStrictEqual(expect.any(Function))
  expect(CommandMap.commandMap['ProcessExplorer.getMenuEntryIds']).toStrictEqual(expect.any(Function))
  expect(CommandMap.commandMap['ProcessExplorer.killProcess']).toStrictEqual(expect.any(Function))
  expect(CommandMap.commandMap['ProcessExplorer.rerender']).toStrictEqual(expect.any(Function))
  expect(CommandMap.commandMap['ProcessExplorer.createE2eFixtureProcess']).toStrictEqual(expect.any(Function))
  expect(CommandMap.commandMap['ProcessExplorer.disposeE2eFixtureProcess']).toStrictEqual(expect.any(Function))
  expect(CommandMap.commandMap['ProcessExplorer.debugProcess']).toStrictEqual(expect.any(Function))
  expect(CommandMap.commandMap['ProcessExplorer.setError']).toStrictEqual(expect.any(Function))
  expect(CommandMap.commandMap['ProcessExplorer.setRootProcessId']).toStrictEqual(expect.any(Function))
  expect(CommandMap.commandMap['ProcessExplorer.takeHeapSnapshot']).toStrictEqual(expect.any(Function))
  expect(CommandMap.commandMap['ProcessExplorer.showWorkers']).toStrictEqual(expect.any(Function))
  expect(CommandMap.commandMap['ProcessExplorer.copy']).toStrictEqual(expect.any(Function))
  expect(CommandMap.commandMap['ProcessExplorer.copyAll']).toStrictEqual(expect.any(Function))
})
