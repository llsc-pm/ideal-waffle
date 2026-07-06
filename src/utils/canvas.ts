// Canvas 工具：DPR 适配、圆角矩形、网格辅助
import { CANVAS_SIZE } from "@/game/constants"

/** 高清屏适配，返回缩放后的 ctx */
export function setupHiDPICanvas(
  canvas: HTMLCanvasElement,
  logicalSize = CANVAS_SIZE,
  cssSize?: string,
): CanvasRenderingContext2D {
  const dpr = window.devicePixelRatio || 1
  canvas.width = logicalSize * dpr
  canvas.height = logicalSize * dpr
  const css = cssSize ?? `${logicalSize}px`
  canvas.style.width = css
  canvas.style.height = css
  const ctx = canvas.getContext("2d")!
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.imageSmoothingEnabled = true
  return ctx
}

/** 圆角矩形路径（兼容旧浏览器） */
export function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

/** 简易确定性随机（基于种子，用于装饰物布局稳定） */
export function seededRandom(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 0xffffffff
  }
}

/** 颜色加深 / 变亮，amount 范围 -1~1 */
export function shadeColor(hex: string, amount: number): string {
  const c = hex.replace("#", "")
  const num = parseInt(c, 16)
  let r = (num >> 16) & 0xff
  let g = (num >> 8) & 0xff
  let b = num & 0xff
  if (amount >= 0) {
    r = Math.round(r + (255 - r) * amount)
    g = Math.round(g + (255 - g) * amount)
    b = Math.round(b + (255 - b) * amount)
  } else {
    const a = 1 + amount
    r = Math.round(r * a)
    g = Math.round(g * a)
    b = Math.round(b * a)
  }
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`
}

/** HSL 转十六进制，用于彩虹蛇 */
export function hslToHex(h: number, s: number, l: number): string {
  s /= 100
  l /= 100
  const k = (n: number) => (n + h / 30) % 12
  const a = s * Math.min(l, 1 - l)
  const f = (n: number) =>
    l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
  const toHex = (v: number) =>
    Math.round(v * 255)
      .toString(16)
      .padStart(2, "0")
  return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`
}
