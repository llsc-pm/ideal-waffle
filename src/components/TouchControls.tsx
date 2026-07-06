// 触摸虚拟按键：方向 + 加速
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight, Zap } from "lucide-react"
import type { DirName } from "@/game/types"

interface Props {
  onDir: (dir: DirName) => void
  onBoostStart: () => void
  onBoostEnd: () => void
}

export default function TouchControls({ onDir, onBoostStart, onBoostEnd }: Props) {
  const btnCls =
    "flex items-center justify-center rounded-2xl bg-cream text-grassDeep shadow-chunkySm active:translate-y-1 active:shadow-none ring-2 ring-grassDeep/15"

  const press = (dir: DirName) => (e: React.PointerEvent) => {
    e.preventDefault()
    onDir(dir)
  }

  return (
    <div className="mt-4 flex items-center justify-between gap-4 md:hidden">
      {/* 方向键 */}
      <div className="grid grid-cols-3 grid-rows-3 gap-1.5">
        <span />
        <button className={btnCls} style={{ width: 52, height: 52 }} onPointerDown={press("up")} aria-label="上">
          <ChevronUp className="h-6 w-6" />
        </button>
        <span />
        <button className={btnCls} style={{ width: 52, height: 52 }} onPointerDown={press("left")} aria-label="左">
          <ChevronLeft className="h-6 w-6" />
        </button>
        <span />
        <button className={btnCls} style={{ width: 52, height: 52 }} onPointerDown={press("right")} aria-label="右">
          <ChevronRight className="h-6 w-6" />
        </button>
        <span />
        <button className={btnCls} style={{ width: 52, height: 52 }} onPointerDown={press("down")} aria-label="下">
          <ChevronDown className="h-6 w-6" />
        </button>
        <span />
      </div>

      {/* 加速 */}
      <button
        className="flex h-16 w-16 items-center justify-center rounded-full bg-orange text-white shadow-chunkySm active:translate-y-1 active:shadow-none ring-2 ring-orange/40"
        onPointerDown={(e) => {
          e.preventDefault()
          onBoostStart()
        }}
        onPointerUp={(e) => {
          e.preventDefault()
          onBoostEnd()
        }}
        onPointerLeave={() => onBoostEnd()}
        aria-label="加速"
      >
        <Zap className="h-7 w-7" />
      </button>
    </div>
  )
}
