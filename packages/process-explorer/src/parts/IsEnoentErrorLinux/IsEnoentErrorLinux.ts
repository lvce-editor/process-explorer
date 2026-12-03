import * as ErrorCodes from '../ErrorCodes/ErrorCodes.ts'

export const isEnoentErrorLinux = (error: unknown): boolean => {
  return (error as { readonly code?: unknown }).code === ErrorCodes.ENOENT
}
