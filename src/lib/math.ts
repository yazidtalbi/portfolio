export const clamp01 = (value: number) => Math.min(1, Math.max(0, value))

export const damp = (current: number, target: number, lambda: number, delta: number) => {
  return current + (target - current) * (1 - Math.exp(-lambda * delta))
}
