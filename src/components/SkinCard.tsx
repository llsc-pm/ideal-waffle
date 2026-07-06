// 皮肤选择卡片：用小型 Canvas 实时渲染皮肤样例
import { useEffect, useRef } from "react"
import { Check } from "lucide-react"
import { SKINS } from "@/game/skins"
import { CELL_SIZE } from "@/game/constants"
import { drawSnake } from "@/game/renderer"
import type { Snake, Skin } from "@/game/types"
import { setupHiDPICanvas } from "@/utils/canvas"

interface Props {
  skin: Skin
  selected: boolean
  onSelect: () => void
}

const PREVIEW_SIZE = 120

function SkinPreview({ skin }: { skin: Skin }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = setupHiDPICanvas(canvas, PREVIEW_SIZE)
    let raf = 0

    // S 形蛇身
    const previewSnake: Snake = {
      body: [
        { x: 6, y: 4 },
        { x: 5, y: 4 },
        { x: 4, y: 4 },
        { x: 3, y: 4 },
        { x: 3, y: 5 },
        { x: 3, y: 6 },
        { x: 4, y: 6 },
        { x: 5, y: 6 },
        { x: 6, y: 6 },
      ],
      dir: { x: 1, y: 0 },
      pendingDir: { x: 1, y: 0 },
      grow: 0,
    }

    // 计算 bounding box 并居中缩放
    const xs = previewSnake.body.map((p) => p.x)
    const ys = previewSnake.body.map((p) => p.y)
    const minX = Math.min(...xs)
    const maxX = Math.max(...xs)
    const minY = Math.min(...ys)
    const maxY = Math.max(...ys)
    const gridW = (maxX - minX + 1) * CELL_SIZE
    const gridH = (maxY - minY + 1) * CELL_SIZE
    const padding = 14
    const scale = Math.min(
      (PREVIEW_SIZE - padding * 2) / gridW,
      (PREVIEW_SIZE - padding * 2) / gridH,
    )
    const offsetX =
      (PREVIEW_SIZE - gridW * scale) / 2 - minX * CELL_SIZE * scale
    const offsetY =
      (PREVIEW_SIZE - gridH * scale) / 2 - minY * CELL_SIZE * scale

    const draw = (time: number) => {
      ctx.clearRect(0, 0, PREVIEW_SIZE, PREVIEW_SIZE)
      ctx.fillStyle = skin.cardBg
      ctx.fillRect(0, 0, PREVIEW_SIZE, PREVIEW_SIZE)
      // 圆点装饰底纹
      ctx.fillStyle = "rgba(255,255,255,0.35)"
      for (let y = 8; y < PREVIEW_SIZE; y += 16) {
        for (let x = 8; x < PREVIEW_SIZE; x += 16) {
          ctx.beginPath()
          ctx.arc(x, y, 1.2, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      ctx.save()
      ctx.translate(offsetX, offsetY)
      ctx.scale(scale, scale)
      drawSnake(ctx, {
        snake: previewSnake,
        skin,
        time,
        boost: false,
        shake: 0,
      })
      ctx.restore()
      raf = requestAnimationFrame(draw)
    }
    draw(0)
    return () => cancelAnimationFrame(raf)
  }, [skin])

  return (
    <canvas
      ref={canvasRef}
      width={PREVIEW_SIZE}
      height={PREVIEW_SIZE}
      className="mx-auto block"
      style={{ width: PREVIEW_SIZE, height: PREVIEW_SIZE }}
    />
  )
}

export default function SkinCard({ skin, selected, onSelect }: Props) {
  return (
    <button
      onClick={onSelect}
      className={`group relative flex flex-col items-center gap-2 rounded-3xl p-3 transition-all duration-200 ${
        selected
          ? "bg-cream ring-4 ring-grass shadow-soft scale-[1.03]"
          : "bg-cream/70 ring-2 ring-grassDeep/10 hover:ring-grass/50 hover:bg-cream"
      }`}
    >
      {selected && (
        <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-grass text-white shadow-chunkySm">
          <Check className="h-4 w-4" />
        </span>
      )}
      <div
        className="overflow-hidden rounded-2xl ring-2 ring-grassDeep/15"
        style={{ background: skin.cardBg }}
      >
        <SkinPreview skin={skin} />
      </div>
      <div className="text-center">
        <div className="flex items-center justify-center gap-1 font-display text-base font-bold text-grassDeep">
          <span>{skin.emoji}</span>
          <span>{skin.name}</span>
        </div>
        <div className="mt-0.5 text-xs font-semibold text-grassDeep/60">
          {skin.desc}
        </div>
      </div>
    </button>
  )
}

export { SKINS }
