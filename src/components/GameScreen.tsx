// 游戏界面：画布 + HUD + 暂停/结算浮层 + 触摸控制
import { Home, Play, RotateCcw } from "lucide-react"
import { useKeyboard } from "@/hooks/useKeyboard"
import type { DirName } from "@/game/types"
import { useGameStore } from "@/store/gameStore"
import GameCanvas from "./GameCanvas"
import Hud from "./Hud"
import EndScreen from "./EndScreen"
import TouchControls from "./TouchControls"

export default function GameScreen() {
  const inputRef = useKeyboard()
  const phase = useGameStore((s) => s.phase)
  const resumeGame = useGameStore((s) => s.resumeGame)
  const restart = useGameStore((s) => s.restart)
  const backToMenu = useGameStore((s) => s.backToMenu)

  const handleTouchDir = (dir: DirName) => {
    inputRef.current.queuedDir = dir
  }

  return (
    <div className="relative mx-auto flex min-h-screen w-full max-w-3xl flex-col items-center justify-center gap-3 px-3 py-4">
      <Hud />

      <div className="relative">
        <GameCanvas inputRef={inputRef} />

        {/* 暂停浮层 */}
        {phase === "paused" && (
          <div className="absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-grassDeep/50 p-4 backdrop-blur-sm">
            <div className="panel-card w-full max-w-xs animate-popIn p-6 text-center">
              <div className="mb-2 text-5xl">⏸️</div>
              <h3 className="font-display text-2xl font-bold text-grassDeep">
                已暂停
              </h3>
              <p className="mt-1 text-sm font-semibold text-grassDeep/60">
                按 P / 空格 继续
              </p>
              <div className="mt-4 flex flex-col gap-2">
                <button
                  onClick={resumeGame}
                  className="btn-chunky bg-grass"
                >
                  <Play className="h-5 w-5 fill-white" />
                  继续
                </button>
                <div className="flex gap-2">
                  <button
                    onClick={restart}
                    className="btn-chunky bg-orange flex-1 text-base"
                  >
                    <RotateCcw className="h-4 w-4" />
                    重开
                  </button>
                  <button
                    onClick={backToMenu}
                    className="btn-chunky bg-pink flex-1 text-base"
                  >
                    <Home className="h-4 w-4" />
                    菜单
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 结算浮层 */}
        {(phase === "won" || phase === "lost") && <EndScreen />}
      </div>

      {/* 触摸控制（仅移动端） */}
      <TouchControls
        onDir={handleTouchDir}
        onBoostStart={() => {
          inputRef.current.boost = true
        }}
        onBoostEnd={() => {
          inputRef.current.boost = false
        }}
      />
    </div>
  )
}
