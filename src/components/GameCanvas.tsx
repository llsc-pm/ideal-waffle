// 游戏画布：接入引擎、输入、循环与渲染
import { useEffect, useRef } from "react"
import { useGameLoop } from "@/hooks/useGameLoop"
import type { InputState } from "@/hooks/useKeyboard"
import {
  BOOST_TICK_MS,
  BOOST_DRAIN_PER_TICK,
  DIFFICULTIES,
  ENERGY_PER_DROP,
  ENERGY_REGEN_PER_TICK,
  GRID_SIZE,
  MAX_ENERGY,
  MAX_SPEED_LEVEL,
  SCORE,
  SPEED_LEVEL_FOODS,
  SPEED_LEVEL_TICK_DELTA,
  STAR_BOOST_TICKS,
} from "@/game/constants"
import { createInitialSnake, setPendingDir, spawnFood, step } from "@/game/engine"
import { render } from "@/game/renderer"
import { getSkin } from "@/game/skins"
import { useGameStore } from "@/store/gameStore"
import type { Food, GamePhase, Snake } from "@/game/types"
import { setupHiDPICanvas } from "@/utils/canvas"

interface Props {
  inputRef: React.MutableRefObject<InputState>
}

export default function GameCanvas({ inputRef }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null)

  const phase = useGameStore((s) => s.phase)
  const difficulty = useGameStore((s) => s.difficulty)
  const skinId = useGameStore((s) => s.skinId)
  const skin = getSkin(skinId)

  // 游戏运行时数据（不触发重渲染）
  const snakeRef = useRef<Snake>(createInitialSnake())
  const foodRef = useRef<Food | null>(null)
  const lastTickRef = useRef(0)
  const elapsedMsRef = useRef(0)
  const starBoostTicksRef = useRef(0)
  const shakeRef = useRef(0)
  const totalFoodsRef = useRef(0)
  const speedLevelRef = useRef(1)
  const scoreRef = useRef(0)
  const maxLengthRef = useRef(3)
  const energyRef = useRef(MAX_ENERGY)
  const currentBoostRef = useRef(false)
  const lastHudSyncRef = useRef(0)
  const prevPhaseRef = useRef<GamePhase>("idle")

  // 进入 playing 时初始化新一局
  useEffect(() => {
    if (phase === "playing" && prevPhaseRef.current !== "playing") {
      snakeRef.current = createInitialSnake()
      foodRef.current = spawnFood(snakeRef.current, GRID_SIZE)
      lastTickRef.current = performance.now()
      elapsedMsRef.current = 0
      starBoostTicksRef.current = 0
      shakeRef.current = 0
      totalFoodsRef.current = 0
      speedLevelRef.current = 1
      scoreRef.current = 0
      maxLengthRef.current = 3
      energyRef.current = MAX_ENERGY
      currentBoostRef.current = false
    }
    prevPhaseRef.current = phase
  }, [phase])

  // 初始化 Canvas
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    ctxRef.current = setupHiDPICanvas(
      canvas,
      600,
      "min(82vw, 600px)",
    )
    render(ctxRef.current, {
      snake: snakeRef.current,
      food: foodRef.current,
      skin,
      time: performance.now(),
      boost: false,
      shake: 0,
    })
  }, [skin])

  const loopActive = phase !== "idle"

  useGameLoop((delta, now) => {
    const ctx = ctxRef.current
    if (!ctx) return
    const store = useGameStore.getState()

    // 处理一次性输入请求
    if (inputRef.current.restartRequested) {
      inputRef.current.restartRequested = false
      store.restart()
      return
    }
    if (inputRef.current.pauseRequested) {
      inputRef.current.pauseRequested = false
      if (store.phase === "playing") store.pauseGame()
      else if (store.phase === "paused") store.resumeGame()
    }

    // 震动衰减
    if (shakeRef.current > 0) {
      shakeRef.current = Math.max(0, shakeRef.current - delta / 400)
    }

    const currentPhase = useGameStore.getState().phase

    if (currentPhase === "playing") {
      const willBoost =
        (inputRef.current.boost && energyRef.current > 0) ||
        starBoostTicksRef.current > 0
      currentBoostRef.current = willBoost

      const diffCfg = DIFFICULTIES[difficulty]
      const baseTick = Math.max(
        60,
        diffCfg.tickMs - (speedLevelRef.current - 1) * SPEED_LEVEL_TICK_DELTA,
      )
      const tickInterval = willBoost ? BOOST_TICK_MS : baseTick

      if (now - lastTickRef.current >= tickInterval) {
        lastTickRef.current = now

        // 应用缓冲方向
        if (inputRef.current.queuedDir) {
          snakeRef.current = setPendingDir(
            snakeRef.current,
            inputRef.current.queuedDir,
          )
          inputRef.current.queuedDir = null
        }

        const result = step({
          snake: snakeRef.current,
          food: foodRef.current,
          gridSize: GRID_SIZE,
        })

        if (result.collision) {
          shakeRef.current = 1
          store.recordEvent("crash")
          store.endGame(false)
        } else {
          snakeRef.current = result.snake

          if (result.ate) {
            const ate = result.ate
            scoreRef.current += SCORE[ate]
            maxLengthRef.current = Math.max(
              maxLengthRef.current,
              result.snake.body.length,
            )
            totalFoodsRef.current += 1

            // 速度等级
            let newLevel = 1
            for (let i = 0; i < SPEED_LEVEL_FOODS.length; i++) {
              if (totalFoodsRef.current >= SPEED_LEVEL_FOODS[i]) {
                newLevel = i + 1
              }
            }
            speedLevelRef.current = Math.min(MAX_SPEED_LEVEL, newLevel)

            if (ate === "drop") {
              energyRef.current = Math.min(
                MAX_ENERGY,
                energyRef.current + ENERGY_PER_DROP,
              )
              store.recordEvent("drop")
            } else if (ate === "star") {
              starBoostTicksRef.current = STAR_BOOST_TICKS
              store.recordEvent("star")
            } else {
              store.recordEvent("eat")
            }

            foodRef.current = spawnFood(result.snake, GRID_SIZE)

            // 棋盘填满（完美通关）
            if (!foodRef.current) {
              store.endGame(true)
            } else if (scoreRef.current >= store.targetScore) {
              store.endGame(true)
            }
          }

          // 能量
          if (willBoost) {
            energyRef.current = Math.max(
              0,
              energyRef.current - BOOST_DRAIN_PER_TICK,
            )
          } else {
            energyRef.current = Math.min(
              MAX_ENERGY,
              energyRef.current + ENERGY_REGEN_PER_TICK,
            )
          }
          if (starBoostTicksRef.current > 0) starBoostTicksRef.current -= 1
        }
      }

      elapsedMsRef.current += delta
    }

    // HUD 同步（节流到 ~20fps，仅变化时触发订阅者重渲染）
    if (now - lastHudSyncRef.current > 50) {
      lastHudSyncRef.current = now
      store.syncHud({
        score: scoreRef.current,
        maxLength: maxLengthRef.current,
        energy: energyRef.current,
        speedLevel: speedLevelRef.current,
        boost: currentBoostRef.current,
        elapsedMs: elapsedMsRef.current,
      })
    }

    // 渲染
    render(ctx, {
      snake: snakeRef.current,
      food: foodRef.current,
      skin,
      time: now,
      boost: currentBoostRef.current,
      shake: shakeRef.current,
    })
  }, loopActive)

  return (
    <div className="relative">
      <div className="rounded-3xl bg-grassDeep/15 p-2 shadow-soft ring-4 ring-cream/80">
        <canvas
          ref={canvasRef}
          className="block rounded-2xl ring-2 ring-grassDeep/40"
          style={{ width: "min(82vw, 600px)", height: "min(82vw, 600px)" }}
        />
      </div>
    </div>
  )
}
