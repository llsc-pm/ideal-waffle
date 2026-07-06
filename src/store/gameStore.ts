// 游戏状态机：UI 相关状态，触发 React 重渲染
import { create } from "zustand"
import { DIFFICULTIES } from "@/game/constants"
import type { Difficulty, GamePhase } from "@/game/types"

export type HudEvent = "eat" | "star" | "drop" | "crash" | null

interface GameState {
  phase: GamePhase
  skinId: string
  difficulty: Difficulty

  // HUD 数据
  score: number
  targetScore: number
  maxLength: number
  energy: number
  speedLevel: number
  boost: boolean
  elapsedMs: number
  lastEvent: HudEvent
  eventSeq: number // 事件序号，每次更新递增，用于触发反馈动画

  // actions
  setSkin: (id: string) => void
  setDifficulty: (d: Difficulty) => void
  startGame: () => void
  pauseGame: () => void
  resumeGame: () => void
  restart: () => void
  backToMenu: () => void
  endGame: (won: boolean) => void
  syncHud: (hud: Partial<HudPayload>) => void
  recordEvent: (event: HudEvent) => void
}

interface HudPayload {
  score: number
  maxLength: number
  energy: number
  speedLevel: number
  boost: boolean
  elapsedMs: number
}

const initialHud = {
  score: 0,
  maxLength: 3,
  energy: 100,
  speedLevel: 1,
  boost: false,
  elapsedMs: 0,
}

export const useGameStore = create<GameState>((set) => ({
  phase: "idle",
  skinId: "grass",
  difficulty: "normal",
  ...initialHud,
  targetScore: DIFFICULTIES.normal.targetScore,
  lastEvent: null,
  eventSeq: 0,

  setSkin: (id) => set({ skinId: id }),
  setDifficulty: (d) =>
    set({ difficulty: d, targetScore: DIFFICULTIES[d].targetScore }),

  startGame: () =>
    set({
      phase: "playing",
      ...initialHud,
      targetScore: DIFFICULTIES[useGameStore.getState().difficulty].targetScore,
      lastEvent: null,
    }),

  pauseGame: () => set({ phase: "paused", boost: false }),
  resumeGame: () => set({ phase: "playing" }),

  restart: () =>
    set({
      phase: "playing",
      ...initialHud,
      targetScore: DIFFICULTIES[useGameStore.getState().difficulty].targetScore,
      lastEvent: null,
    }),

  backToMenu: () =>
    set({
      phase: "idle",
      ...initialHud,
      lastEvent: null,
    }),

  endGame: (won) => set({ phase: won ? "won" : "lost", boost: false }),

  syncHud: (hud) => set(hud),

  recordEvent: (event) =>
    set((s) => ({ lastEvent: event, eventSeq: s.eventSeq + 1 })),
}))
