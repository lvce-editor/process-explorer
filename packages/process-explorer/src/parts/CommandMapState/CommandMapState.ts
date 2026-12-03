interface State {
  commandMap: Readonly<Record<string, unknown>>
}

export const state: State = {
  commandMap: {},
}
