// 键盘输入处理：返回输入意图 ref
import { useEffect, useRef } from "react"
import type { DirName } from "@/game/types"

export interface InputState {
  queuedDir: DirName | null
  boost: boolean
  pauseRequested: boolean
  restartRequested: boolean
}

const KEY_DIR_MAP: Record<string, DirName> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  w: "up",
  s: "down",
  a: "left",
  d: "right",
  W: "up",
  S: "down",
  A: "left",
  D: "right",
}

export function useKeyboard() {
  const inputRef = useRef<InputState>({
    queuedDir: null,
    boost: false,
    pauseRequested: false,
    restartRequested: false,
  })

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // 防止方向键滚动页面
      if (
        ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(
          e.key,
        )
      ) {
        e.preventDefault()
      }

      const dir = KEY_DIR_MAP[e.key]
      if (dir) {
        inputRef.current.queuedDir = dir
        return
      }
      if (e.key === "Shift") {
        inputRef.current.boost = true
        return
      }
      if (e.key === "p" || e.key === "P" || e.key === " ") {
        inputRef.current.pauseRequested = true
        return
      }
      if (e.key === "r" || e.key === "R") {
        inputRef.current.restartRequested = true
        return
      }
    }
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === "Shift") {
        inputRef.current.boost = false
      }
    }

    window.addEventListener("keydown", onKeyDown)
    window.addEventListener("keyup", onKeyUp)
    // 窗口失焦时清空 boost，防止卡住
    const onBlur = () => {
      inputRef.current.boost = false
    }
    window.addEventListener("blur", onBlur)
    return () => {
      window.removeEventListener("keydown", onKeyDown)
      window.removeEventListener("keyup", onKeyUp)
      window.removeEventListener("blur", onBlur)
    }
  }, [])

  return inputRef
}
