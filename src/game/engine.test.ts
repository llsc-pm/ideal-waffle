// 引擎纯函数单元测试
import { describe, expect, it } from "vitest"
import {
  createInitialSnake,
  findEmptyCell,
  hitsSelf,
  hitsWall,
  isOpposite,
  setPendingDir,
  spawnFood,
  step,
  vecEq,
} from "./engine"
import type { Food, Snake } from "./types"
import { DIRECTIONS, GRID_SIZE } from "./constants"

describe("engine - 基础工具", () => {
  it("isOpposite 正确识别反向", () => {
    expect(isOpposite(DIRECTIONS.left, DIRECTIONS.right)).toBe(true)
    expect(isOpposite(DIRECTIONS.up, DIRECTIONS.down)).toBe(true)
    expect(isOpposite(DIRECTIONS.left, DIRECTIONS.up)).toBe(false)
  })

  it("vecEq 判断向量相等", () => {
    expect(vecEq({ x: 1, y: 2 }, { x: 1, y: 2 })).toBe(true)
    expect(vecEq({ x: 1, y: 2 }, { x: 2, y: 1 })).toBe(false)
  })
})

describe("engine - 初始蛇", () => {
  it("初始蛇 3 节，朝右，头部在中心", () => {
    const snake = createInitialSnake()
    expect(snake.body).toHaveLength(3)
    expect(snake.dir).toEqual(DIRECTIONS.right)
    const cx = Math.floor(GRID_SIZE / 2)
    const cy = Math.floor(GRID_SIZE / 2)
    expect(snake.body[0]).toEqual({ x: cx, y: cy })
  })
})

describe("engine - 方向控制", () => {
  it("禁止 180° 反向", () => {
    const snake = createInitialSnake() // 朝右
    const updated = setPendingDir(snake, "left")
    expect(updated.pendingDir).toEqual(DIRECTIONS.right) // 不变
  })

  it("允许 90° 转向", () => {
    const snake = createInitialSnake()
    const updated = setPendingDir(snake, "up")
    expect(updated.pendingDir).toEqual(DIRECTIONS.up)
  })

  it("同方向不更新", () => {
    const snake = createInitialSnake()
    const updated = setPendingDir(snake, "right")
    expect(updated).toBe(snake)
  })
})

describe("engine - 碰撞检测", () => {
  it("hitsWall 检测越界", () => {
    expect(hitsWall({ x: -1, y: 0 }, GRID_SIZE)).toBe(true)
    expect(hitsWall({ x: 0, y: -1 }, GRID_SIZE)).toBe(true)
    expect(hitsWall({ x: GRID_SIZE, y: 0 }, GRID_SIZE)).toBe(true)
    expect(hitsWall({ x: 0, y: GRID_SIZE }, GRID_SIZE)).toBe(true)
    expect(hitsWall({ x: 5, y: 5 }, GRID_SIZE)).toBe(false)
  })

  it("hitsSelf 不生长时忽略尾部", () => {
    const body = [
      { x: 5, y: 5 },
      { x: 4, y: 5 },
      { x: 3, y: 5 },
    ]
    // 头部移动到原尾部位置（3,5），不生长时不应判碰撞
    expect(hitsSelf({ x: 3, y: 5 }, body, false)).toBe(false)
    // 生长时尾部保留，应判碰撞
    expect(hitsSelf({ x: 3, y: 5 }, body, true)).toBe(true)
    // 撞到中间节段
    expect(hitsSelf({ x: 4, y: 5 }, body, false)).toBe(true)
  })
})

describe("engine - step 移动", () => {
  it("正常移动：头部前进，尾部移除", () => {
    const snake = createInitialSnake()
    const result = step({ snake, food: null, gridSize: GRID_SIZE })
    expect(result.collision).toBeNull()
    expect(result.snake.body).toHaveLength(3) // 不生长长度不变
    // 头部应向右移动一格
    const cx = Math.floor(GRID_SIZE / 2)
    const cy = Math.floor(GRID_SIZE / 2)
    expect(result.snake.body[0]).toEqual({ x: cx + 1, y: cy })
  })

  it("撞墙返回 collision=wall", () => {
    const snake: Snake = {
      body: [
        { x: GRID_SIZE - 1, y: 0 },
        { x: GRID_SIZE - 2, y: 0 },
      ],
      dir: DIRECTIONS.right,
      pendingDir: DIRECTIONS.right,
      grow: 0,
    }
    const result = step({ snake, food: null, gridSize: GRID_SIZE })
    expect(result.collision).toBe("wall")
  })

  it("自咬返回 collision=self", () => {
    // 构造一个会自咬的蛇（U 形回头）
    const snake: Snake = {
      body: [
        { x: 5, y: 5 },
        { x: 5, y: 6 },
        { x: 4, y: 6 },
        { x: 4, y: 5 },
      ],
      dir: DIRECTIONS.left, // 朝左
      pendingDir: DIRECTIONS.up, // 向上转，会撞到 (5,4)？不，构造回头
      grow: 0,
    }
    // 改为直接撞身体：头 (5,5) 向下移动到 (5,6) 是身体第二节
    snake.pendingDir = DIRECTIONS.down
    // 但 down 与当前 left 不反向，可以应用。新头 (5,6) 是 body[1]，碰撞
    const result = step({ snake, food: null, gridSize: GRID_SIZE })
    expect(result.collision).toBe("self")
  })
})

describe("engine - 食物", () => {
  it("findEmptyCell 返回未被占据的格子", () => {
    const body = [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
    ]
    const cell = findEmptyCell(body, 3, () => 0.5)
    expect(cell).not.toBeNull()
    if (cell) {
      expect(body.some((b) => vecEq(b, cell))).toBe(false)
    }
  })

  it("findEmptyCell 棋盘满时返回 null", () => {
    const body: { x: number; y: number }[] = []
    for (let y = 0; y < 2; y++) {
      for (let x = 0; x < 2; x++) {
        body.push({ x, y })
      }
    }
    expect(findEmptyCell(body, 2)).toBeNull()
  })

  it("spawnFood 在空格子生成食物", () => {
    const snake = createInitialSnake()
    const food = spawnFood(snake, GRID_SIZE, () => 0.999)
    expect(food).not.toBeNull()
    if (food) {
      expect(snake.body.some((b) => vecEq(b, food.pos))).toBe(false)
      expect(["apple", "star", "drop"]).toContain(food.kind)
    }
  })

  it("step 吃到苹果后蛇变长", () => {
    const snake: Snake = {
      body: [
        { x: 5, y: 5 },
        { x: 4, y: 5 },
        { x: 3, y: 5 },
      ],
      dir: DIRECTIONS.right,
      pendingDir: DIRECTIONS.right,
      grow: 0,
    }
    const food: Food = {
      pos: { x: 6, y: 5 },
      kind: "apple",
      spawnAt: 0,
    }
    const result = step({ snake, food, gridSize: GRID_SIZE })
    expect(result.ate).toBe("apple")
    expect(result.foodConsumed).toEqual(food)
    expect(result.snake.body).toHaveLength(4) // 生长
    expect(result.snake.body[0]).toEqual({ x: 6, y: 5 })
  })
})
