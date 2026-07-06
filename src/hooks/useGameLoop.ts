// 游戏循环：requestAnimationFrame 驱动，每帧调用 callback
import { useEffect, useRef } from "react"

export function useGameLoop(
  callback: (deltaMs: number, timeMs: number) => void,
  active: boolean,
) {
  const cbRef = useRef(callback)
  cbRef.current = callback

  const rafRef = useRef<number>(0)
  const lastRef = useRef<number>(0)

  useEffect(() => {
    if (!active) return
    lastRef.current = performance.now()

    const loop = (now: number) => {
      const delta = now - lastRef.current
      lastRef.current = now
      cbRef.current(delta, now)
      rafRef.current = requestAnimationFrame(loop)
    }
    rafRef.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(rafRef.current)
  }, [active])
}
