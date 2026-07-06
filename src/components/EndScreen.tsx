// 结算界面：胜利 / 失败 浮层
import { Home, RotateCcw, Trophy, Skull } from "lucide-react"
import { useGameStore } from "@/store/gameStore"

function formatTime(ms: number) {
  const totalSec = Math.floor(ms / 1000)
  const m = Math.floor(totalSec / 60)
  const s = totalSec % 60
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`
}

export default function EndScreen() {
  const phase = useGameStore((s) => s.phase)
  const score = useGameStore((s) => s.score)
  const targetScore = useGameStore((s) => s.targetScore)
  const maxLength = useGameStore((s) => s.maxLength)
  const elapsedMs = useGameStore((s) => s.elapsedMs)
  const restart = useGameStore((s) => s.restart)
  const backToMenu = useGameStore((s) => s.backToMenu)

  const won = phase === "won"
  const progressPct = Math.min(100, Math.round((score / targetScore) * 100))

  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center bg-grassDeep/40 p-4 backdrop-blur-sm">
      <div
        className={`panel-card relative w-full max-w-md animate-popIn p-6 sm:p-8 ${
          won ? "ring-4 ring-sun/50" : "ring-4 ring-pink/40"
        }`}
      >
        {/* 装饰角标 */}
        <div
          className={`absolute -top-6 left-1/2 -translate-x-1/2 rounded-full px-4 py-1 font-display text-sm font-bold text-white shadow-chunkySm ${
            won ? "bg-sun text-grassDeep" : "bg-pink"
          }`}
        >
          {won ? "🏆 通关" : "💥 失败"}
        </div>

        {/* 主图标 */}
        <div className="mb-4 mt-2 flex justify-center">
          <div
            className={`flex h-20 w-20 items-center justify-center rounded-full text-white shadow-soft ${
              won ? "bg-grass animate-breathe" : "bg-pink"
            }`}
          >
            {won ? (
              <Trophy className="h-10 w-10" />
            ) : (
              <Skull className="h-10 w-10" />
            )}
          </div>
        </div>

        {/* 标题 */}
        <h2 className="text-center font-display text-3xl font-bold text-grassDeep">
          {won ? "太棒了！" : "再接再厉！"}
        </h2>
        <p className="mt-1 text-center font-body text-sm font-semibold text-grassDeep/60">
          {won
            ? "你成功喂饱了小蛇，达成目标分数"
            : score >= targetScore
              ? "棋盘已被填满，完美通关"
              : "小蛇撞到了，下次小心一点"}
        </p>

        {/* 成绩网格 */}
        <div className="mt-5 grid grid-cols-2 gap-3">
          <Stat
            label="最终分数"
            value={`${score}`}
            sub={`/ ${targetScore}`}
            color="bg-butter/70 text-grassDeep"
          />
          <Stat
            label="完成度"
            value={`${progressPct}%`}
            color="bg-grass/15 text-grassDeep"
          />
          <Stat
            label="最长长度"
            value={`${maxLength}`}
            sub="节"
            color="bg-sky/20 text-grassDeep"
          />
          <Stat
            label="用时"
            value={formatTime(elapsedMs)}
            color="bg-pink/15 text-grassDeep"
          />
        </div>

        {/* 按钮 */}
        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <button
            onClick={restart}
            className="btn-chunky bg-grass flex-1"
          >
            <RotateCcw className="h-5 w-5" />
            再玩一次
          </button>
          <button
            onClick={backToMenu}
            className="btn-chunky bg-orange flex-1"
          >
            <Home className="h-5 w-5" />
            主菜单
          </button>
        </div>
      </div>
    </div>
  )
}

function Stat({
  label,
  value,
  sub,
  color,
}: {
  label: string
  value: string
  sub?: string
  color: string
}) {
  return (
    <div className={`rounded-2xl ${color} px-4 py-3 ring-1 ring-grassDeep/10`}>
      <div className="text-[10px] font-bold uppercase tracking-wider opacity-70">
        {label}
      </div>
      <div className="flex items-baseline gap-1">
        <span className="font-display text-2xl font-bold">{value}</span>
        {sub && <span className="text-xs font-bold opacity-60">{sub}</span>}
      </div>
    </div>
  )
}
