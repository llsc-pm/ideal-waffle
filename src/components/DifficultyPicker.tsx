// 难度选择：三档分段控件
import { DIFFICULTIES } from "@/game/constants"
import { useGameStore } from "@/store/gameStore"
import type { Difficulty } from "@/game/types"

const ORDER: Difficulty[] = ["easy", "normal", "hard"]

export default function DifficultyPicker() {
  const difficulty = useGameStore((s) => s.difficulty)
  const setDifficulty = useGameStore((s) => s.setDifficulty)

  return (
    <div className="flex w-full gap-2 rounded-2xl bg-cream/70 p-1.5 ring-2 ring-grassDeep/10">
      {ORDER.map((d) => {
        const cfg = DIFFICULTIES[d]
        const active = difficulty === d
        return (
          <button
            key={d}
            onClick={() => setDifficulty(d)}
            className={`flex flex-1 flex-col items-center gap-0.5 rounded-xl px-3 py-2 font-display transition-all ${
              active
                ? "bg-grass text-white shadow-chunkySm"
                : "text-grassDeep hover:bg-grass/10"
            }`}
          >
            <span className="text-xl">{cfg.emoji}</span>
            <span className="text-sm font-bold">{cfg.label}</span>
            <span
              className={`text-[10px] font-semibold ${
                active ? "text-white/80" : "text-grassDeep/50"
              }`}
            >
              {cfg.desc}
            </span>
          </button>
        )
      })}
    </div>
  )
}
