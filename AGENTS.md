# GotPlans-Web 协作规则

- 角色资产铁律：小人及一切与人有关的图形，只能用 `src/lib/ink-character/painter.ts`（原样移植自 `/Users/zhh/GitHub/GotPlans/apple/Packages/GotPlansKit/Sources/GotPlansActivity/InkCharacter.swift`）与 `characterFromSeed` 生成；禁止手画 SVG 角色、头像、手或人物插画。触摸示意只能用纯圆点。
- 设备与界面铁律：MacBook Pro、iPhone 16 Pro、iPad Pro、Apple Watch 一律使用 `src/assets/devices/` 内的官方拟真硬件外框图（WebP/PNG），严禁用简陋纯 CSS 盒子画设备；屏内界面严格还原 `GotPlansKit` 真实 SwiftUI 布局；官网交互优先绑定滚轮（`useScroll`）与鼠标移动（目光/倾斜/换装/全息），不放令人困惑的假输入框或手势教学引导点。
- 文案极简：只用大标题 + 一句副标题；不加眉标、编号小字、说明小字、标签胶囊、等宽注释。能用画面表达的绝不写字。
- 色板：宣纸 `#F6F4EF`、纸卡 `#FFFFFF`、抬升 `#F0ECE4`、墨 `#1C1B19`、朱砂 `#BF3B36`、松烟 `#3E7A56`、靛蓝 `#3D6B9E`、赭石 `#C76F2E`、深色 `#09090B`/`#18181B`。无 Emoji、无发光渐变按钮；Liquid Glass 只用于浮层控件。
- 水合安全：render 中禁用 `Math.random`/`Date.now`；行内 style 不写 `calc(a% + b%)`。
- 构建：先停 dev 服务，再 `rm -rf .next && npm run build`（输出 `out/`）；开发：`rm -rf .next && npm run dev -- --port 3000`。dev 运行中绝不执行 build。
- 部署：推送 `main` 后由 `.github/workflows/deploy.yml` 发布到 GitHub Pages。
