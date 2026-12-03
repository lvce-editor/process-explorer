export const isEnoentErrorWindows = (
  error: unknown,
): boolean | '' | null | undefined => {
  const candidate = error as Readonly<{ message?: string }> | null | undefined
  return (
    candidate &&
    candidate.message &&
    candidate.message.includes('The system cannot find the path specified.')
  )
}
