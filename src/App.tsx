import { useGameStore } from "@/store/gameStore"
import StartScreen from "@/components/StartScreen"
import GameScreen from "@/components/GameScreen"

export default function App() {
  const phase = useGameStore((s) => s.phase)

  if (phase === "idle") return <StartScreen />
  return <GameScreen />
}
