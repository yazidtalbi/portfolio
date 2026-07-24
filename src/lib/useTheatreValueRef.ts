import { useEffect, useRef } from 'react'

export function useTheatreValueRef<T extends Record<string, unknown>>(object: {
  value: T
  onValuesChange: (callback: (value: T) => void) => () => void
}) {
  const values = useRef<T>(object.value)

  useEffect(() => {
    values.current = object.value
    return object.onValuesChange((next) => {
      values.current = next
    })
  }, [object])

  return values
}
