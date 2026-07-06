// 游戏常量：网格、画布、速度、能量、难度

export const GRID_SIZE = 20 // 20x20 网格
export const CELL_SIZE = 30 // 每格 30px
export const CANVAS_SIZE = GRID_SIZE * CELL_SIZE // 600px

// 速度（tick 间隔，ms）
export const BASE_TICK_MS = 140
export const BOOST_TICK_MS = 70
export const STAR_BOOST_TICKS = 8 // 吃星星后短暂加速持续 tick 数

// 能量
export const MAX_ENERGY = 100
export const BOOST_DRAIN_PER_TICK = 2.2
export const ENERGY_REGEN_PER_TICK = 0.35
export const ENERGY_PER_DROP = 35

// 速度等级（吃果实提升）
export const MAX_SPEED_LEVEL = 5
export const SPEED_LEVEL_FOODS = [3, 8, 14, 22, 32] // 累计果实数阈值
// 每升一级，正常 tick 减少 8ms
export const SPEED_LEVEL_TICK_DELTA = 8

// 难度配置
export interface DifficultyConfig {
  label: string
  emoji: string
  targetScore: number
  tickMs: number
  desc: string
}

export const DIFFICULTIES: Record<"easy" | "normal" | "hard", DifficultyConfig> = {
  easy: {
    label: "简单",
    emoji: "🌱",
    targetScore: 30,
    tickMs: 160,
    desc: "慢节奏 · 30 分获胜",
  },
  normal: {
    label: "普通",
    emoji: "🍀",
    targetScore: 50,
    tickMs: 130,
    desc: "标准节奏 · 50 分获胜",
  },
  hard: {
    label: "困难",
    emoji: "🔥",
    targetScore: 80,
    tickMs: 100,
    desc: "急速节奏 · 80 分获胜",
  },
}

// 食物得分
export const SCORE = {
  apple: 1,
  star: 3,
  drop: 0,
} as const

// 食物刷新概率（普通苹果占大头）
export const FOOD_SPAWN_TABLE: { kind: "apple" | "star" | "drop"; weight: number }[] = [
  { kind: "apple", weight: 70 },
  { kind: "star", weight: 15 },
  { kind: "drop", weight: 15 },
]

// 方向向量
export const DIRECTIONS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
} as const

export type DirName = keyof typeof DIRECTIONS
