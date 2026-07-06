// 游戏引擎：纯函数，无副作用，便于单元测试
import { DIRECTIONS, FOOD_SPAWN_TABLE, GRID_SIZE } from "./constants"
import type {
  DirName,
  Food,
  FoodKind,
  Snake,
  StepInput,
  StepResult,
  Vec2,
} from "./types"

const DIR_LIST = Object.values(DIRECTIONS)

/** 是否反向（180°） */
export function isOpposite(a: Vec2, b: Vec2): boolean {
  return a.x + b.x === 0 && a.y + b.y === 0
}

/** 向量相等 */
export function vecEq(a: Vec2, b: Vec2): boolean {
  return a.x === b.x && a.y === b.y
}

/** 创建初始蛇：居中，3 节，朝右 */
export function createInitialSnake(gridSize = GRID_SIZE): Snake {
  const cx = Math.floor(gridSize / 2)
  const cy = Math.floor(gridSize / 2)
  return {
    body: [
      { x: cx, y: cy },
      { x: cx - 1, y: cy },
      { x: cx - 2, y: cy },
    ],
    dir: DIRECTIONS.right,
    pendingDir: DIRECTIONS.right,
    grow: 0,
  }
}

/** 设置下一方向（验证非反向、非当前方向） */
export function setPendingDir(snake: Snake, dir: DirName): Snake {
  const next = DIRECTIONS[dir]
  // 禁止反向（基于当前已应用方向）
  if (isOpposite(next, snake.dir)) return snake
  // 同方向无需更新
  if (vecEq(next, snake.dir)) return snake
  return { ...snake, pendingDir: next }
}

/** 在网格中找一个未被蛇身占据的格子 */
export function findEmptyCell(
  body: Vec2[],
  gridSize: number,
  rng: () => number = Math.random,
): Vec2 | null {
  const occupied = new Set(body.map((p) => `${p.x},${p.y}`))
  const empties: Vec2[] = []
  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x++) {
      if (!occupied.has(`${x},${y}`)) empties.push({ x, y })
    }
  }
  if (empties.length === 0) return null
  return empties[Math.floor(rng() * empties.length)]
}

/** 按权重随机食物种类 */
export function rollFoodKind(rng: () => number = Math.random): FoodKind {
  const total = FOOD_SPAWN_TABLE.reduce((s, f) => s + f.weight, 0)
  let r = rng() * total
  for (const f of FOOD_SPAWN_TABLE) {
    r -= f.weight
    if (r <= 0) return f.kind
  }
  return "apple"
}

/** 生成新食物 */
export function spawnFood(
  snake: Snake,
  gridSize: number,
  rng: () => number = Math.random,
): Food | null {
  const pos = findEmptyCell(snake.body, gridSize, rng)
  if (!pos) return null
  return { pos, kind: rollFoodKind(rng), spawnAt: performance.now() }
}

/** 检测撞墙 */
export function hitsWall(head: Vec2, gridSize: number): boolean {
  return head.x < 0 || head.y < 0 || head.x >= gridSize || head.y >= gridSize
}

/** 检测撞自身（撞到除尾部最后一节外的身体，除非本帧生长） */
export function hitsSelf(head: Vec2, body: Vec2[], willGrow: boolean): boolean {
  // 若本帧生长，尾部不移动，需检查包含尾部的所有节
  // 若不生长，尾部会移动，最后一段不参与碰撞
  const limit = willGrow ? body.length : body.length - 1
  for (let i = 0; i < limit; i++) {
    if (vecEq(head, body[i])) return true
  }
  return false
}

/**
 * 推进一帧
 * 1. 应用 pendingDir（验证非反向）
 * 2. 计算新头位置
 * 3. 判断是否吃到食物
 * 4. 判断撞墙 / 撞自身
 * 5. 移动身体（吃果实则生长）
 */
export function step(input: StepInput): StepResult {
  const { snake, food, gridSize } = input
  // 应用缓冲方向
  const dir = isOpposite(snake.pendingDir, snake.dir)
    ? snake.dir
    : snake.pendingDir

  const head = snake.body[0]
  const newHead: Vec2 = { x: head.x + dir.x, y: head.y + dir.y }

  // 是否吃到食物
  const ate = food && vecEq(newHead, food.pos) ? food.kind : null
  const willGrow = ate !== null || snake.grow > 0

  // 碰撞检测
  let collision: "wall" | "self" | null = null
  if (hitsWall(newHead, gridSize)) {
    collision = "wall"
  } else if (hitsSelf(newHead, snake.body, willGrow)) {
    collision = "self"
  }

  if (collision) {
    // 返回未移动的蛇，由调用方决定结束
    return {
      snake: { ...snake, dir },
      ate: null,
      collision,
      foodConsumed: null,
    }
  }

  // 移动身体：新头加入，尾部根据是否生长决定是否保留
  const newBody: Vec2[] = [newHead, ...snake.body]
  let remainingGrow = snake.grow
  if (ate) {
    // 吃果实生长，不移除尾部
    // grow 不增加，因为本次生长由 ate 触发
  } else if (remainingGrow > 0) {
    remainingGrow -= 1
  } else {
    newBody.pop()
  }

  const newSnake: Snake = {
    body: newBody,
    dir,
    pendingDir: dir,
    grow: remainingGrow,
  }

  return {
    snake: newSnake,
    ate,
    collision: null,
    foodConsumed: ate ? food : null,
  }
}

/** 获取蛇头朝向（用于绘制眼睛） */
export function headDirection(snake: Snake): DirName {
  const d = snake.dir
  const found = DIR_LIST.find((v) => vecEq(v, d))
  if (found === DIRECTIONS.up) return "up"
  if (found === DIRECTIONS.down) return "down"
  if (found === DIRECTIONS.left) return "left"
  return "right"
}
