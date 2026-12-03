import * as ErrorCodes from '../ErrorCodes/ErrorCodes.ts'

export const isEsrchError = (error: unknown): boolean | null | undefined => {
  const candidate = error as Readonly<{ code?: unknown }> | null | undefined
  return candidate && candidate.code === ErrorCodes.ESRCH
}
