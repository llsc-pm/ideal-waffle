// 开始界面：标题、皮肤选择、难度选择、开始按钮
import { Play, ArrowLeftRight, Zap, Pause, RotateCcw } from "lucide-react"
import { SKINS } from "@/game/skins"
import { useGameStore } from "@/store/gameStore"
import SkinCard from "./SkinCard"
import DifficultyPicker from "./DifficultyPicker"

function FloatingDeco() {
  // 浮动果实装饰
  const items = [
    { emoji: "🍎", top: "8%", left: "6%", delay: "0s", size: "text-5xl" },
    { emoji: "⭐", top: "18%", right: "8%", delay: "0.5s", size: "text-4xl" },
    { emoji: "💧", bottom: "14%", left: "10%", delay: "1s", size: "text-4xl" },
    { emoji: "🌸", top: "45%", left: "3%", delay: "1.5s", size: "text-3xl" },
    { emoji: "🍄", bottom: "8%", right: "12%", delay: "0.8s", size: "text-4xl" },
    { emoji: "🍃", top: "30%", right: "4%", delay: "1.2s", size: "text-3xl" },
  ]
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {items.map((it, i) => (
        <span
          key={i}
          className={`absolute ${it.size} animate-floatY opacity-70`}
          style={{
            top: it.top,
            left: it.left,
            right: it.right,
            bottom: it.bottom,
            animationDelay: it.delay,
          }}
        >
          {it.emoji}
        </span>
      ))}
    </div>
  )
}

export default function StartScreen() {
  const skinId = useGameStore((s) => s.skinId)
  const setSkin = useGameStore((s) => s.setSkin)
  const startGame = useGameStore((s) => s.startGame)

  return (
    <div className="relative mx-auto flex min-h-screen w-full max-w-4xl flex-col items-center justify-center px-4 py-8">
      <FloatingDeco />

      {/* 标题 */}
      <div className="relative z-10 mb-6 text-center animate-popIn">
        <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-butter px-4 py-1 font-display text-sm font-bold text-orange ring-2 ring-orange/30">
          <span className="animate-wobble inline-block">🐍</span>
          卡通贪吃蛇 · Demo
        </div>
        <h1 className="font-display text-5xl font-bold leading-tight text-grassDeep drop-shadow-sm sm:text-7xl">
          <span className="text-grass">蛇蛇</span>
          <span className="text-orange">大冒险</span>
        </h1>
        <p className="mt-3 max-w-md font-body text-base font-semibold text-grassDeep/70">
          操控可爱的卡通蛇穿梭草地，吞噬果实、加速冲刺，达成目标分数即可获胜！
        </p>
      </div>

      {/* 主面板 */}
      <div className="relative z-10 w-full max-w-3xl space-y-5">
        {/* 皮肤选择 */}
        <section className="panel-card p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-grassDeep">
              选择皮肤
            </h2>
            <span className="text-xs font-bold text-grassDeep/50">
              {SKINS.length} 款可选
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {SKINS.map((skin) => (
              <SkinCard
                key={skin.id}
                skin={skin}
                selected={skinId === skin.id}
                onSelect={() => setSkin(skin.id)}
              />
            ))}
          </div>
        </section>

        {/* 难度 + 开始 */}
        <section className="panel-card p-4 sm:p-5">
          <div className="mb-3">
            <h2 className="font-display text-lg font-bold text-grassDeep">
              难度
            </h2>
          </div>
          <DifficultyPicker />
        </section>

        {/* 操作说明 */}
        <section className="panel-card p-4 sm:p-5">
          <h2 className="mb-3 font-display text-lg font-bold text-grassDeep">
            玩法
          </h2>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Tip
              icon={<ArrowLeftRight className="h-4 w-4" />}
              title="移动"
              desc="方向键 / WASD"
              color="bg-grass/15 text-grassDeep"
            />
            <Tip
              icon={<Zap className="h-4 w-4" />}
              title="加速"
              desc="按住 Shift"
              color="bg-orange/15 text-orange"
            />
            <Tip
              icon={<Pause className="h-4 w-4" />}
              title="暂停"
              desc="P / 空格"
              color="bg-sky/20 text-sky-700"
            />
            <Tip
              icon={<RotateCcw className="h-4 w-4" />}
              title="重开"
              desc="R 键"
              color="bg-pink/15 text-pink"
            />
          </div>
          <div className="mt-3 rounded-xl bg-butter/60 p-3 text-sm font-semibold text-grassDeep/80">
            <span className="font-bold text-berry">🍎 苹果</span> +1 分 · 
            <span className="font-bold text-orange"> ⭐ 星星</span> +3 分并短暂加速 · 
            <span className="font-bold text-sky-700"> 💧 水滴</span> +35 能量
          </div>
        </section>

        {/* 开始按钮 */}
        <div className="flex justify-center pt-2">
          <button
            onClick={startGame}
            className="btn-chunky bg-grass text-xl px-12 py-4 hover:bg-grassDark"
          >
            <Play className="h-6 w-6 fill-white" />
            开始游戏
          </button>
        </div>
      </div>
    </div>
  )
}

function Tip({
  icon,
  title,
  desc,
  color,
}: {
  icon: React.ReactNode
  title: string
  desc: string
  color: string
}) {
  return (
    <div className={`flex items-center gap-2 rounded-xl ${color} px-3 py-2`}>
      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/60">
        {icon}
      </span>
      <div className="leading-tight">
        <div className="text-sm font-bold">{title}</div>
        <div className="text-[10px] font-semibold opacity-70">{desc}</div>
      </div>
    </div>
  )
}
