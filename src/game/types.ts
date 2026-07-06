// 游戏核心类型定义

export interface Vec2 {
  x: number
  y: number
}

export type DirName = "up" | "down" | "left" | "right"

export interface Snake {
  /** body[0] 为蛇头 */
  body: Vec2[]
  /** 当前移动方向（已应用） */
  dir: Vec2
  /** 缓冲方向，下次 tick 应用，防止同帧连按反向自杀 */
  pendingDir: Vec2
  /** 待生长的节段数（吃果实后 +1） */
  grow: number
}

export type FoodKind = "apple" | "star" | "drop"

export interface Food {
  pos: Vec2
  kind: FoodKind
  spawnAt: number // 时间戳，用于动画
}

export type GamePhase = "idle" | "playing" | "paused" | "won" | "lost"

export type Difficulty = "easy" | "normal" | "hard"

export type SkinPattern = "plain" | "screws" | "rainbow" | "flame"

export interface Skin {
  id: string
  name: string
  emoji: string
  desc: string
  headColor: string
  bodyColor: string
  outline: string
  pattern: SkinPattern
  /** 装饰色：火焰尾 / 螺丝点 / 渐变结束色 */
  accent: string
  /** 卡片背景色 */
  cardBg: string
}

/** 引擎每步输入 */
export interface StepInput {
  snake: Snake
  food: Food | null
  gridSize: number
}

/** 引擎每步输出 */
export interface StepResult {
  snake: Snake
  ate: FoodKind | null
  collision: "wall" | "self" | null
  foodConsumed: Food | null
}

/** 输入意图（来自键盘/触摸） */
export interface InputIntent {
  dir?: DirName
  boost: boolean
  togglePause: boolean
  restart: boolean
}
