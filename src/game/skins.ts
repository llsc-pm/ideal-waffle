// 4 款皮肤配置表
import type { Skin } from "./types"

export const SKINS: Skin[] = [
  {
    id: "grass",
    name: "青草蛇",
    emoji: "🐍",
    desc: "经典翠绿，圆润可爱",
    headColor: "#7CC53F",
    bodyColor: "#5FA82C",
    outline: "#2F5D2E",
    pattern: "plain",
    accent: "#A8E063",
    cardBg: "#E8F5D0",
  },
  {
    id: "mecha",
    name: "机甲蛇",
    emoji: "🤖",
    desc: "金属装甲，螺丝点缀",
    headColor: "#8E9BB0",
    bodyColor: "#6C7A8F",
    outline: "#3A4456",
    pattern: "screws",
    accent: "#C7D0DC",
    cardBg: "#DDE3EB",
  },
  {
    id: "rainbow",
    name: "彩虹蛇",
    emoji: "🌈",
    desc: "七彩渐变，梦幻流动",
    headColor: "#FF6B9D",
    bodyColor: "#FF8C42",
    outline: "#3A2A4A",
    pattern: "rainbow",
    accent: "#7EC8FF",
    cardBg: "#F0E6FF",
  },
  {
    id: "flame",
    name: "小火龙",
    emoji: "🔥",
    desc: "烈焰伴身，尾随火光",
    headColor: "#FF6B3D",
    bodyColor: "#E63946",
    outline: "#5C1A0A",
    pattern: "flame",
    accent: "#FFD166",
    cardBg: "#FFE0CC",
  },
]

export function getSkin(id: string): Skin {
  return SKINS.find((s) => s.id === id) ?? SKINS[0]
}
