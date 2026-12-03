import * as CommandMapState from '../CommandMapState/CommandMapState.ts'

export const get = (): Readonly<Record<string, unknown>> => {
  return CommandMapState.state.commandMap
}
