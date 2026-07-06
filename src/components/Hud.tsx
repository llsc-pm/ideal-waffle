// HUD：分数 / 目标 / 速度 / 能量条 + 暂停按钮
import { Pause, Play, RotateCcw, Zap, Gauge, Apple, Target } from "lucide-react"
import { MAX_ENERGY } from "@/game/constants"
import { useGameStore } from "@/store/gameStore"

function formatTime(ms: number) {
  const totalSec = Math.floor(ms / 1000)
  const m = Math.floor(totalSec / 60)
  const s = totalSec % 60
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`
}

export default function Hud() {
  const score = useGameStore((s) => s.score)
  const targetScore = useGameStore((s) => s.targetScore)
  const maxLength = useGameStore((s) => s.maxLength)
  const energy = useGameStore((s) => s.energy)
  const speedLevel = useGameStore((s) => s.speedLevel)
  const boost = useGameStore((s) => s.boost)
  const elapsedMs = useGameStore((s) => s.elapsedMs)
  const phase = useGameStore((s) => s.phase)
  const pauseGame = useGameStore((s) => s.pauseGame)
  const resumeGame = useGameStore((s) => s.resumeGame)
  const restart = useGameStore((s) => s.restart)

  const progressPct = Math.min(100, (score / targetScore) * 100)

  return (
    <div className="panel-card w-full p-3 sm:p-4">
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        {/* 分数 */}
        <div className="flex items-center gap-2 rounded-2xl bg-butter/70 px-3 py-2 ring-2 ring-orange/30">
          <Apple className="h-5 w-5 text-berry" />
          <div className="leading-tight">
            <div className="font-display text-xl font-bold text-grassDeep">
              {score}
            </div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-grassDeep/60">
              分数
            </div>
          </div>
        </div>

        {/* 目标进度 */}
        <div className="flex flex-1 items-center gap-2 rounded-2xl bg-grass/15 px-3 py-2 ring-2 ring-grass/30">
          <Target className="h-5 w-5 text-grassDark" />
          <div className="flex-1 leading-tight">
            <div className="flex items-baseline justify-between">
              <span className="font-display text-sm font-bold text-grassDeep">
                目标 {targetScore}
              </span>
              <span className="text-[10px] font-bold text-grassDeep/60">
                {Math.round(progressPct)}%
              </span>
            </div>
            <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-grassDeep/15">
              <div
                className="h-full rounded-full bg-gradient-to-r from-grass to-sun transition-all duration-200"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* 速度 */}
        <div className="flex items-center gap-2 rounded-2xl bg-sky/20 px-3 py-2 ring-2 ring-sky/40">
          <Gauge className="h-5 w-5 text-sky-700" />
          <div className="leading-tight">
            <div className="font-display text-xl font-bold text-grassDeep">
              Lv{speedLevel}
            </div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-grassDeep/60">
              速度
            </div>
          </div>
        </div>

        {/* 能量 */}
        <div
          className={`flex items-center gap-2 rounded-2xl px-3 py-2 ring-2 transition-colors ${
            boost
              ? "bg-orange/25 ring-orange/60"
              : "bg-pink/15 ring-pink/40"
          }`}
        >
          <Zap
            className={`h-5 w-5 ${boost ? "text-orange" : "text-pink"}`}
          />
          <div className="leading-tight">
            <div className="flex items-baseline gap-1">
              <span className="font-display text-xl font-bold text-grassDeep">
                {Math.round(energy)}
              </span>
              <span className="text-[10px] font-bold text-grassDeep/60">
                / {MAX_ENERGY}
              </span>
            </div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-grassDeep/60">
              能量
            </div>
          </div>
        </div>

        {/* 计时 */}
        <div className="hidden items-center gap-2 rounded-2xl bg-cream px-3 py-2 ring-2 ring-grassDeep/15 sm:flex">
          <div className="leading-tight">
            <div className="font-display text-xl font-bold text-grassDeep">
              {formatTime(elapsedMs)}
            </div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-grassDeep/60">
              用时
            </div>
          </div>
        </div>

        {/* 控制按钮 */}
        <div className="flex items-center gap-2">
          {phase === "playing" ? (
            <button
              onClick={pauseGame}
              className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sun text-grassDeep shadow-chunkySm transition active:translate-y-1"
              aria-label="暂停"
            >
              <Pause className="h-5 w-5" />
            </button>
          ) : (
            <button
              onClick={resumeGame}
              className="flex h-10 w-10 items-center justify-center rounded-2xl bg-grass text-white shadow-chunkySm transition active:translate-y-1"
              aria-label="继续"
            >
              <Play className="h-5 w-5" />
            </button>
          )}
          <button
            onClick={restart}
            className="flex h-10 w-10 items-center justify-center rounded-2xl bg-pink text-white shadow-chunkySm transition active:translate-y-1"
            aria-label="重新开始"
          >
            <RotateCcw className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="mt-2 flex items-center gap-2 text-[11px] font-bold text-grassDeep/70">
        <span className="pill bg-grass/15 text-grassDeep">
          🍎 +1 分
        </span>
        <span className="pill bg-sun/30 text-grassDeep">⭐ +3 分 · 短暂加速</span>
        <span className="pill bg-sky/25 text-grassDeep">💧 +{35} 能量</span>
        <span className="ml-auto hidden sm:inline">最长 {maxLength} 节</span>
      </div>
    </div>
  )
}
