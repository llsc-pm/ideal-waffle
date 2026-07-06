## 1. 架构设计

```mermaid
flowchart TD
    "A[React UI 层<br/>StartScreen / GameScreen / EndScreen / HUD]" --> "B[游戏状态机<br/>Zustand Store]"
    "B" --> "C[游戏引擎<br/>useGameLoop Hook + Canvas 渲染]"
    "C" --> "D[渲染层<br/>Canvas2D 绘制场景/蛇/果实]"
    "C" --> "E[输入系统<br/>键盘 + 触摸虚拟按键]"
    "E" --> "C"
    "C" --> "F[皮肤系统<br/>参数化皮肤配置表]"
    "D" --> "F"
```

整体为纯前端单页应用，所有游戏逻辑运行在浏览器内，无后端依赖。

## 2. 技术描述

- **前端**：React 18 + TypeScript + Vite + Tailwind CSS
- **状态管理**：Zustand（游戏状态机：idle / playing / paused / won / lost）
- **渲染**：Canvas 2D API（600×600 逻辑画布，DPR 适配高清屏）
- **动画**：requestAnimationFrame 驱动固定步长游戏循环 + CSS 过渡用于 UI 微交互
- **字体**：Google Fonts 加载 `Fredoka` 与 `Nunito`
- **图标**：lucide-react（按钮图标）+ emoji（果实 / 装饰）
- **后端**：无

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| `/` | 单页应用，通过游戏状态机切换三个界面（开始 / 游戏 / 结束），不使用路由 |

## 4. 关键模块与代码结构

```
src/
├── App.tsx                      # 顶层组件，根据 gamePhase 渲染对应界面
├── main.tsx                     # 入口
├── index.css                    # Tailwind + 全局字体 / 变量
├── store/
│   └── gameStore.ts             # Zustand：游戏状态机 + 配置
├── game/
│   ├── constants.ts             # 网格、速度、目标分数等常量
│   ├── types.ts                 # Vec2 / Snake / Food / Skin 等类型
│   ├── skins.ts                 # 4 款皮肤配置表（颜色/图案/装饰）
│   ├── engine.ts                # 纯函数：step / spawnFood / checkCollision
│   └── renderer.ts              # Canvas 绘制：场景 / 蛇 / 果实 / 动画
├── hooks/
│   ├── useGameLoop.ts           # rAF 循环 + 固定步长调度
│   └── useKeyboard.ts           # 键盘输入处理（方向 / 加速 / 暂停）
├── components/
│   ├── StartScreen.tsx          # 开始界面
│   ├── GameScreen.tsx           # 游戏画布 + HUD 容器
│   ├── GameCanvas.tsx           # Canvas 元素 + 引擎接入
│   ├── Hud.tsx                  # 顶栏 HUD
│   ├── EndScreen.tsx            # 结算界面
│   ├── SkinCard.tsx             # 皮肤选择卡片
│   ├── DifficultyPicker.tsx     # 难度选择
│   └── TouchControls.tsx        # 触摸虚拟按键
└── utils/
    └── canvas.ts                # DPR 适配 / 圆角矩形等工具
```

### 4.1 游戏状态机（Zustand）

```ts
type GamePhase = 'idle' | 'playing' | 'paused' | 'won' | 'lost'

interface GameState {
  phase: GamePhase
  score: number
  targetScore: number
  maxLength: number
  energy: number         // 0~100，加速消耗
  speedLevel: number     // 1~5，吃果实提升
  skinId: string
  difficulty: 'easy' | 'normal' | 'hard'
  // actions...
}
```

### 4.2 游戏循环（useGameLoop）

- 使用 `requestAnimationFrame`，固定步长 `tickInterval`（默认 120ms，加速时 60ms）
- 每次 tick 调用 `engine.step()` 更新蛇位置，再调用 `renderer.draw()` 重绘
- 加速：按住 Shift 时 `tickInterval` 减半并消耗能量；能量为 0 时强制回正常速度

### 4.3 渲染（renderer.ts）

- `drawScene()`：草地底纹 + 装饰物（程序化随机但固定种子）
- `drawSnake()`：根据皮肤配置绘制头/身/尾，头部带眼睛与朝向，身体节段带挤压动画（基于 sin(time)）
- `drawFood()`：苹果 / 星星 / 水滴，带旋转与浮动动画
- 所有绘制使用 `Math.round` + DPR 缩放保证像素清晰

### 4.4 皮肤系统（skins.ts）

```ts
interface Skin {
  id: string
  name: string
  emoji: string
  headColor: string
  bodyColor: string
  outline: string
  pattern: 'plain' | 'screws' | 'rainbow' | 'flame'
  accent: string  // 装饰色（火焰尾 / 螺丝点 / 渐变结束色）
}
```

| 皮肤 | 主色 | 图案 | 特色 |
|------|------|------|------|
| 青草蛇 | `#7CC53F` | plain | 经典绿色，圆润可爱 |
| 机甲蛇 | `#8E9BB0` | screws | 节段带螺丝点，金属质感 |
| 彩虹蛇 | 渐变 | rainbow | 身体按节段循环色相 |
| 小火龙 | `#FF6B3D` | flame | 尾部带火焰粒子 |

### 4.5 胜负机制

- **胜利**：分数 ≥ 目标分数（简单 30 / 普通 50 / 困难 80）
- **失败**：蛇头撞墙或撞到自身（不含尾部最后一节，除非本帧吃果实）
- 每个普通苹果 +1 分 + 长度 +1；金色星星 +3 分 + 长度 +1 + 短暂加速 buff；水滴 +0 分但 +30 能量

### 4.6 输入映射

| 按键 | 行为 |
|------|------|
| ↑ ↓ ← → / W A S D | 改变方向（禁止 180° 反向） |
| Shift（按住） | 加速，消耗能量 |
| P / Space | 暂停 / 继续 |
| R | 重新开始 |

## 5. 数据模型

游戏运行时数据全部保存在 React 状态与 `useRef` 中，不持久化。Demo 阶段不引入数据库。

### 5.1 运行时数据结构

```ts
interface Vec2 { x: number; y: number }

interface Snake {
  body: Vec2[]          // body[0] 为蛇头
  dir: Vec2             // 当前方向
  pendingDir: Vec2      // 缓冲下一帧方向，防止同帧连按反向自杀
  grow: number          // 待生长的节段数
}

interface Food {
  pos: Vec2
  kind: 'apple' | 'star' | 'drop'
  spawnAt: number
}

interface Skin { /* 见 4.4 */ }
```

## 6. 基础素材方案

- **零外部图片依赖**：所有美术通过 Canvas 2D API 程序化绘制（圆角矩形、圆形、贝塞尔曲线）
- **字体**：Google Fonts 在线加载 `Fredoka`（700 标题）与 `Nunito`（400/700 正文）
- **图标**：`lucide-react` 提供 UI 按钮（暂停、重启、设置），果实与装饰使用 emoji
- **音效**：可选，Demo 阶段使用 WebAudio 程序化合成简短提示音（吃果实 / 失败），默认关闭
- **皮肤预览**：开始界面皮肤卡片使用小型 Canvas 实时渲染皮肤样例，无图片资源

## 7. 测试策略

- 引擎纯函数（`engine.ts`）使用 Vitest 编写单元测试，覆盖：移动、吃果实生长、撞墙、自咬、胜利达成
- 渲染层手动在浏览器验证视觉
- 关键路径手测：开始 → 游戏 → 暂停 → 继续 → 胜利 / 失败 → 重玩
