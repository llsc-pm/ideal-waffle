// Canvas 渲染层：场景 / 蛇 / 果实，全部程序化绘制
import { CANVAS_SIZE, CELL_SIZE, GRID_SIZE } from "./constants"
import { headDirection } from "./engine"
import type { Food, Skin, Snake } from "./types"
import {
  hslToHex,
  roundRectPath,
  seededRandom,
  shadeColor,
} from "@/utils/canvas"

export interface RenderState {
  snake: Snake
  food?: Food | null
  skin: Skin
  time: number // ms
  boost: boolean // 是否加速
  shake: number // 0~1 屏幕震动量（碰撞反馈）
}

// 预生成场景装饰物（固定种子保证稳定）
interface Decoration {
  x: number
  y: number
  type: "flower" | "mushroom" | "stone" | "grass"
  color: string
  rot: number
  scale: number
}

let decorationsCache: Decoration[] | null = null

function getDecorations(): Decoration[] {
  if (decorationsCache) return decorationsCache
  const rng = seededRandom(20240706)
  const items: Decoration[] = []
  const palette = ["#FF6B9D", "#FFD166", "#FF8C42", "#7EC8FF", "#A78BFA"]
  const count = 14
  for (let i = 0; i < count; i++) {
    items.push({
      x: rng() * CANVAS_SIZE,
      y: rng() * CANVAS_SIZE,
      type: ["flower", "mushroom", "stone", "grass"][
        Math.floor(rng() * 4)
      ] as Decoration["type"],
      color: palette[Math.floor(rng() * palette.length)],
      rot: (rng() - 0.5) * 0.6,
      scale: 0.7 + rng() * 0.6,
    })
  }
  decorationsCache = items
  return items
}

/** 绘制草地场景底纹 */
export function drawScene(ctx: CanvasRenderingContext2D, time: number) {
  // 整体圆角裁剪
  ctx.save()
  roundRectPath(ctx, 0, 0, CANVAS_SIZE, CANVAS_SIZE, 24)
  ctx.clip()

  // 草地底色：柔和双色棋盘
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      const light = (x + y) % 2 === 0
      ctx.fillStyle = light ? "#A8E063" : "#9AD457"
      ctx.fillRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE)
    }
  }

  // 顶部柔光叠加
  const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_SIZE)
  grad.addColorStop(0, "rgba(255, 255, 255, 0.18)")
  grad.addColorStop(0.5, "rgba(255, 255, 255, 0)")
  grad.addColorStop(1, "rgba(47, 93, 46, 0.12)")
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE)

  // 装饰物
  for (const d of getDecorations()) {
    drawDecoration(ctx, d, time)
  }

  ctx.restore()
}

function drawDecoration(
  ctx: CanvasRenderingContext2D,
  d: Decoration,
  time: number,
) {
  ctx.save()
  ctx.translate(d.x, d.y)
  ctx.rotate(d.rot)
  ctx.scale(d.scale, d.scale)
  const breathe = Math.sin(time / 700 + d.x) * 0.06
  ctx.scale(1 + breathe, 1 + breathe)

  if (d.type === "flower") {
    // 五瓣花
    ctx.fillStyle = d.color
    for (let i = 0; i < 5; i++) {
      ctx.save()
      ctx.rotate((i / 5) * Math.PI * 2)
      ctx.beginPath()
      ctx.ellipse(0, -6, 3.2, 5.2, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }
    ctx.fillStyle = "#FFD166"
    ctx.beginPath()
    ctx.arc(0, 0, 2.6, 0, Math.PI * 2)
    ctx.fill()
  } else if (d.type === "mushroom") {
    // 蘑菇
    ctx.fillStyle = "#FFF1B8"
    ctx.fillRect(-2, 0, 4, 5)
    ctx.fillStyle = "#E63946"
    ctx.beginPath()
    ctx.arc(0, 0, 6, Math.PI, 0)
    ctx.fill()
    ctx.fillStyle = "rgba(255,255,255,0.85)"
    ctx.beginPath()
    ctx.arc(-2, -2, 1.2, 0, Math.PI * 2)
    ctx.arc(2, -1, 1, 0, Math.PI * 2)
    ctx.fill()
  } else if (d.type === "stone") {
    ctx.fillStyle = "#B8B8B8"
    ctx.beginPath()
    ctx.ellipse(0, 0, 7, 4.5, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = "rgba(255,255,255,0.5)"
    ctx.beginPath()
    ctx.ellipse(-2, -1.5, 2.5, 1.2, 0, 0, Math.PI * 2)
    ctx.fill()
  } else {
    // grass 三叶草
    ctx.fillStyle = "#2F5D2E"
    for (let i = -1; i <= 1; i++) {
      ctx.save()
      ctx.translate(i * 3, 0)
      ctx.beginPath()
      ctx.ellipse(0, -3, 2, 5, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }
  }
  ctx.restore()
}

/** 绘制蛇 */
export function drawSnake(
  ctx: CanvasRenderingContext2D,
  state: RenderState,
) {
  const { snake, skin, time, boost } = state
  const body = snake.body
  if (body.length === 0) return

  const cell = CELL_SIZE
  const pad = 2 // 单元格内边距
  const segSize = cell - pad * 2

  // 加速时身体微微发亮
  if (boost) {
    ctx.save()
    ctx.shadowColor = "rgba(255, 209, 102, 0.9)"
    ctx.shadowBlur = 12
  }

  // 从尾部往头部画，让头部叠在最上
  for (let i = body.length - 1; i >= 0; i--) {
    const seg = body[i]
    const isHead = i === 0
    const isTail = i === body.length - 1
    const cx = seg.x * cell + cell / 2
    const cy = seg.y * cell + cell / 2

    // 身体扭动动画：每节段基于位置和时间做轻微挤压
    const wiggle = Math.sin(time / 120 - i * 0.6) * 0.06
    const sx = 1 + (isHead ? 0 : wiggle)
    const sy = 1 - (isHead ? 0 : wiggle)

    ctx.save()
    ctx.translate(cx, cy)
    ctx.scale(sx, sy)

    const fill = segmentColor(skin, i, body.length, time)
    ctx.fillStyle = fill
    ctx.strokeStyle = skin.outline
    ctx.lineWidth = 2.5

    if (isTail && skin.pattern === "flame") {
      drawFlameTail(ctx, segSize, time, skin)
    } else {
      roundRectPath(
        ctx,
        -segSize / 2,
        -segSize / 2,
        segSize,
        segSize,
        isHead ? 9 : 7,
      )
      ctx.fill()
      ctx.stroke()

      // 图案装饰
      if (skin.pattern === "screws" && !isHead) {
        drawScrews(ctx, segSize, skin)
      } else if (skin.pattern === "flame" && !isHead && !isTail) {
        drawFlameScale(ctx, segSize, skin, i)
      }

      // 高光
      ctx.fillStyle = "rgba(255, 255, 255, 0.28)"
      roundRectPath(
        ctx,
        -segSize / 2 + 3,
        -segSize / 2 + 3,
        segSize - 6,
        segSize * 0.35,
        5,
      )
      ctx.fill()
    }

    ctx.restore()

    if (isHead) {
      drawSnakeHead(ctx, cx, cy, segSize, snake, skin, time, boost)
    }
  }

  if (boost) ctx.restore()
}

function segmentColor(
  skin: Skin,
  index: number,
  total: number,
  time: number,
): string {
  if (skin.pattern === "rainbow") {
    const hue = (index / Math.max(total, 1)) * 360 + (time / 30) % 360
    return hslToHex(hue % 360, 75, 60)
  }
  if (skin.pattern === "flame") {
    // 头到尾从亮橙到深红
    const t = index / Math.max(total - 1, 1)
    return shadeColor(skin.headColor, -t * 0.3)
  }
  // plain / screws：交替深浅
  if (index % 2 === 0) return skin.headColor
  return skin.bodyColor
}

function drawScrews(ctx: CanvasRenderingContext2D, size: number, skin: Skin) {
  const r = 1.8
  ctx.fillStyle = skin.accent
  const offs = [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ]
  for (const [ox, oy] of offs) {
    ctx.beginPath()
    ctx.arc(ox * (size / 4), oy * (size / 4), r, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.strokeStyle = skin.outline
  ctx.lineWidth = 0.6
  for (const [ox, oy] of offs) {
    ctx.beginPath()
    ctx.moveTo(ox * (size / 4) - r * 0.6, oy * (size / 4))
    ctx.lineTo(ox * (size / 4) + r * 0.6, oy * (size / 4))
    ctx.stroke()
  }
}

function drawFlameScale(ctx: CanvasRenderingContext2D, size: number, skin: Skin, i: number) {
  ctx.fillStyle = i % 2 === 0 ? skin.accent : shadeColor(skin.accent, -0.15)
  ctx.beginPath()
  ctx.arc(0, 0, size / 6, 0, Math.PI * 2)
  ctx.fill()
}

function drawFlameTail(
  ctx: CanvasRenderingContext2D,
  size: number,
  time: number,
  skin: Skin,
) {
  // 尾部火焰：三层椭圆，随时间跳动
  const flick = 0.8 + Math.sin(time / 90) * 0.2
  ctx.strokeStyle = skin.outline
  ctx.lineWidth = 2.5
  // 底座（暗红）
  ctx.fillStyle = shadeColor(skin.headColor, -0.4)
  roundRectPath(ctx, -size / 2, -size / 2, size, size, 7)
  ctx.fill()
  ctx.stroke()

  // 火焰
  ctx.fillStyle = skin.accent
  ctx.beginPath()
  ctx.ellipse(0, size * 0.1, size * 0.32 * flick, size * 0.45 * flick, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = "#FF8C42"
  ctx.beginPath()
  ctx.ellipse(0, size * 0.05, size * 0.2 * flick, size * 0.3 * flick, 0, 0, Math.PI * 2)
  ctx.fill()
}

function drawSnakeHead(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  snake: Snake,
  skin: Skin,
  time: number,
  boost: boolean,
) {
  const dir = headDirection(snake)
  ctx.save()
  ctx.translate(cx, cy)

  // 根据方向旋转头部
  const rotMap = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 }
  ctx.rotate(rotMap[dir])

  // 眼睛位置（朝右为基准）
  const eyeOffsetX = size * 0.18
  const eyeOffsetY = size * 0.22
  const eyeR = size * 0.13

  // 眼白
  ctx.fillStyle = "#FFFFFF"
  ctx.beginPath()
  ctx.arc(eyeOffsetX, -eyeOffsetY, eyeR, 0, Math.PI * 2)
  ctx.arc(eyeOffsetX, eyeOffsetY, eyeR, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = skin.outline
  ctx.lineWidth = 1.5
  ctx.stroke()

  // 瞳孔（加速时变小，平时跟随时间轻微移动）
  const pupilR = boost ? eyeR * 0.4 : eyeR * 0.55
  const pupilShift = boost ? eyeR * 0.3 : eyeR * 0.18
  ctx.fillStyle = "#1A1A1A"
  ctx.beginPath()
  ctx.arc(eyeOffsetX + pupilShift, -eyeOffsetY, pupilR, 0, Math.PI * 2)
  ctx.arc(eyeOffsetX + pupilShift, eyeOffsetY, pupilR, 0, Math.PI * 2)
  ctx.fill()

  // 眼神高光
  ctx.fillStyle = "#FFFFFF"
  ctx.beginPath()
  ctx.arc(eyeOffsetX + pupilShift + pupilR * 0.3, -eyeOffsetY - pupilR * 0.3, pupilR * 0.35, 0, Math.PI * 2)
  ctx.arc(eyeOffsetX + pupilShift + pupilR * 0.3, eyeOffsetY - pupilR * 0.3, pupilR * 0.35, 0, Math.PI * 2)
  ctx.fill()

  // 吐舌动画（每 ~1.5s 吐一次）
  const tongueCycle = (time % 1500) / 1500
  if (tongueCycle > 0.7) {
    const tongueOut = Math.sin(((tongueCycle - 0.7) / 0.3) * Math.PI)
    const tongueLen = size * 0.5 * tongueOut
    ctx.strokeStyle = "#E63946"
    ctx.lineWidth = 2
    ctx.lineCap = "round"
    ctx.beginPath()
    ctx.moveTo(size * 0.4, 0)
    ctx.lineTo(size * 0.4 + tongueLen, 0)
    // 分叉
    ctx.moveTo(size * 0.4 + tongueLen, 0)
    ctx.lineTo(size * 0.4 + tongueLen + 4, -3)
    ctx.moveTo(size * 0.4 + tongueLen, 0)
    ctx.lineTo(size * 0.4 + tongueLen + 4, 3)
    ctx.stroke()
  }

  // 腮红（可爱加成）
  ctx.fillStyle = "rgba(255, 107, 157, 0.35)"
  ctx.beginPath()
  ctx.arc(-size * 0.1, -size * 0.3, size * 0.08, 0, Math.PI * 2)
  ctx.arc(-size * 0.1, size * 0.3, size * 0.08, 0, Math.PI * 2)
  ctx.fill()

  ctx.restore()
}

/** 绘制食物 */
export function drawFood(
  ctx: CanvasRenderingContext2D,
  food: Food,
  time: number,
) {
  const cell = CELL_SIZE
  const cx = food.pos.x * cell + cell / 2
  const cy = food.pos.y * cell + cell / 2
  const age = (time - food.spawnAt) / 1000
  // 出现弹跳
  const popIn = Math.min(1, age * 4)
  const scale = popIn < 1 ? 0.5 + popIn * 0.5 + Math.sin(popIn * Math.PI) * 0.15 : 1
  // 浮动
  const floatY = Math.sin(time / 400) * 2

  ctx.save()
  ctx.translate(cx, cy + floatY)
  ctx.scale(scale, scale)

  if (food.kind === "apple") {
    drawApple(ctx, time)
  } else if (food.kind === "star") {
    drawStar(ctx, time)
  } else {
    drawDrop(ctx)
  }
  ctx.restore()
}

function drawApple(ctx: CanvasRenderingContext2D, time: number) {
  const r = 9
  // 阴影
  ctx.fillStyle = "rgba(0,0,0,0.15)"
  ctx.beginPath()
  ctx.ellipse(0, r + 4, r * 0.8, 2, 0, 0, Math.PI * 2)
  ctx.fill()
  // 果实
  ctx.fillStyle = "#E63946"
  ctx.strokeStyle = "#5C1A0A"
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(0, 0, r, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()
  // 高光
  ctx.fillStyle = "rgba(255,255,255,0.6)"
  ctx.beginPath()
  ctx.ellipse(-3, -3, 2.5, 1.8, -0.5, 0, Math.PI * 2)
  ctx.fill()
  // 叶子
  ctx.save()
  ctx.translate(1, -r)
  ctx.rotate(Math.sin(time / 600) * 0.1 + 0.3)
  ctx.fillStyle = "#7CC53F"
  ctx.strokeStyle = "#2F5D2E"
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.ellipse(3, -2, 4, 2, 0.3, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()
  ctx.restore()
  // 茎
  ctx.strokeStyle = "#5C3A1A"
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(0, -r)
  ctx.lineTo(0, -r - 3)
  ctx.stroke()
}

function drawStar(ctx: CanvasRenderingContext2D, time: number) {
  const r = 11
  // 旋转
  ctx.rotate(time / 400)
  // 光晕
  ctx.fillStyle = "rgba(255, 209, 102, 0.4)"
  ctx.beginPath()
  ctx.arc(0, 0, r * 1.5, 0, Math.PI * 2)
  ctx.fill()
  // 五角星
  ctx.fillStyle = "#FFD166"
  ctx.strokeStyle = "#B8860B"
  ctx.lineWidth = 2
  ctx.beginPath()
  for (let i = 0; i < 10; i++) {
    const angle = (i / 10) * Math.PI * 2 - Math.PI / 2
    const radius = i % 2 === 0 ? r : r * 0.45
    const px = Math.cos(angle) * radius
    const py = Math.sin(angle) * radius
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  // 中心高光
  ctx.fillStyle = "rgba(255,255,255,0.7)"
  ctx.beginPath()
  ctx.arc(-2, -2, 2, 0, Math.PI * 2)
  ctx.fill()
}

function drawDrop(ctx: CanvasRenderingContext2D) {
  const r = 9
  // 光晕
  ctx.fillStyle = "rgba(126, 200, 255, 0.35)"
  ctx.beginPath()
  ctx.arc(0, 0, r * 1.4, 0, Math.PI * 2)
  ctx.fill()
  // 水滴形
  ctx.fillStyle = "#7EC8FF"
  ctx.strokeStyle = "#2C5F8D"
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(0, -r - 4)
  ctx.bezierCurveTo(r * 0.8, -r * 0.4, r, r * 0.4, 0, r)
  ctx.bezierCurveTo(-r, r * 0.4, -r * 0.8, -r * 0.4, 0, -r - 4)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  // 高光
  ctx.fillStyle = "rgba(255,255,255,0.7)"
  ctx.beginPath()
  ctx.ellipse(-2.5, -1, 1.5, 3, -0.3, 0, Math.PI * 2)
  ctx.fill()
}

/** 主渲染入口 */
export function render(
  ctx: CanvasRenderingContext2D,
  state: RenderState,
) {
  ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE)

  // 屏幕震动
  if (state.shake > 0) {
    const s = state.shake * 6
    ctx.save()
    ctx.translate(
      (Math.random() - 0.5) * s,
      (Math.random() - 0.5) * s,
    )
  }

  drawScene(ctx, state.time)
  if (state.food) drawFood(ctx, state.food, state.time)
  drawSnake(ctx, state)

  if (state.shake > 0) {
    ctx.restore()
  }
}
