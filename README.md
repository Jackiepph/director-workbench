<div align="center">

<img src="docs/assets/app-icon.png" width="96" height="96" alt="导演工作台 · DWB 图标" />

# 导演工作台 · Director Workbench (DWB)

**把导演的思维，写成自己的工具。**  
*Full-Pipeline AI Film & Animation Workbench — Crafted by an Animation Director*

**🇨🇳 简体中文** · [🇺🇸 English](./README.en.md)

![Version](https://img.shields.io/badge/Version-V1.37-2ee6c8?style=flat-square)
![Platform](https://img.shields.io/badge/Platform-Windows%20x64%20%28Electron%2033%29-0ea5e9?style=flat-square)
![License](https://img.shields.io/badge/License-Non--Commercial%20Open%20Source-f59e0b?style=flat-square)
[![Bilibili](https://img.shields.io/badge/Bilibili-%E4%BA%8C%E6%AC%A1%E5%85%83bug-fb7299?style=flat-square)](https://space.bilibili.com/256773874)
[![Promo](https://img.shields.io/badge/%E5%AE%98%E6%96%B9%E5%AE%A3%E4%BC%A0%E7%89%87-BV1LPU6zkEFi-00a1d6?style=flat-square)](https://www.bilibili.com/video/BV1LPU6zkEFi/)
[![YouTube](https://img.shields.io/badge/YouTube%20Trailer-EN%201080p60-ff0000?style=flat-square&logo=youtube&logoColor=white)](https://youtu.be/Q3T2bKX34ks)
![QQ Group](https://img.shields.io/badge/QQ%20%E4%BA%A4%E6%B5%81%E7%BE%A4-1135832438-12b7f5?style=flat-square)

[🎬 观看官方宣传片 (B站)](https://www.bilibili.com/video/BV1LPU6zkEFi/) · [▶️ YouTube 英文宣传片](https://youtu.be/Q3T2bKX34ks) · [📦 下载绿色免安装版 (Releases)](https://github.com/Jackiepph/director-workbench/releases) · [📺 作者 B 站主页](https://space.bilibili.com/256773874) · [🐛 反馈与建议 (Issues)](https://github.com/Jackiepph/director-workbench/issues) · [☕ 支持与交流](#-支持与交流)

<br/>

<a href="https://www.bilibili.com/video/BV1LPU6zkEFi/">
  <img src="docs/assets/showcase_01_hero.jpg" width="100%" alt="导演工作台项目总览与官方宣传片" />
</a>

<sub>👆 点击上方实机总览图前往 B 站观看 <b>《导演工作台》3 分钟官方宣传片（BV1LPU6zkEFi）</b></sub>

</div>

---

## ✨ 实机界面一览（全流程动画导演管线）

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/assets/showcase_02_neural.jpg" width="100%" alt="全局神经流图" /><br/>
      <b>🌐 全局神经流图 & 跨环节血缘透视</b><br/>
      <sub>一部作品的脉络尽在眼前，上游修改自动追踪受影响镜头</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/assets/showcase_03_canvas.jpg" width="100%" alt="内置无限画布中枢联动" /><br/>
      <b>🧭 内置无限画布 · 全管线中枢联动</b><br/>
      <sub>提示词库 / 资产卡片 / 镜头配方 / 外部画布节点自由贯通</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="docs/assets/showcase_04_script.jpg" width="100%" alt="专业剧本与AI制片协作" /><br/>
      <b>📝 02 专业编剧模式 & AI 制片协作</b><br/>
      <sub>原文批注不覆写原稿，引用原文与任意大模型 Agent 逐段推敲</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/assets/showcase_05_assets.jpg" width="100%" alt="资产卡片墙与多槽版本" /><br/>
      <b>🎭 04 资产卡片墙 & 六槽无损定型</b><br/>
      <sub>角色多视图 / 场景 / 道具统一管理，同一角色试到对为止</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="docs/assets/showcase_06_storyboard.jpg" width="100%" alt="故事板拖拽编排" /><br/>
      <b>🎞️ 05 故事板卡片拖拽编排</b><br/>
      <sub>像传统动画故事板一样顺手拖拽排序，挪一张分镜重剪一场戏</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/assets/showcase_07_nle.jpg" width="100%" alt="NLE专业非编时间轴" /><br/>
      <b>⏱️ 一键切入 NLE 专业非编时间轴</b><br/>
      <sub>实时观看剪辑节奏，支持入出点裁剪、刀片切分、音轨波形与 SRT 导出</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="docs/assets/showcase_08_review.jpg" width="100%" alt="专业审片灯箱与双Take对比" /><br/>
      <b>🔍 06 专业审片灯箱 & 双 Take 同帧对比</b><br/>
      <sub>动作差在哪一帧直接画出来，内置洋葱皮叠加、2.39:1 安全框与 A/B 卷帘对比</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/assets/showcase_11_screening.jpg" width="100%" alt="07成片逐帧拉片与动画涂鸦审片室" /><br/>
      <b>🎬 07 逐帧拉片审片室 & 动画随帧涂鸦</b><br/>
      <sub>落笔自动绑定当前帧，支持停留帧数、前后帧洋葱皮与独立导入本地影片拉片学习</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="docs/assets/showcase_10_webai.jpg" width="100%" alt="08 外部网页端AI内嵌协作" /><br/>
      <b>🌍 08 全网页端 AI 内嵌闭环</b><br/>
      <sub>支持接入任意 OpenAI 兼容 API 与本地模型，也可直接内嵌主流网页端 AI 工具形成闭环</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/assets/showcase_09_score.jpg" width="100%" alt="声场配乐台" /><br/>
      <b>🎵 09 声场配乐台（V7 电影连奏引擎）</b><br/>
      <sub>纯原声/史诗/现代三风格切换、动态留白包络、对白自动避让与本地参考曲扒风</sub>
    </td>
  </tr>
</table>

---

## 写在前面

你好，我是 **二次元bug** —— 一位从业 **14 年**、横跨游戏、广告与影视动画三大领域的 **CG 全流程总导演**，也是一位在 AI 时代持续探索的动画人。

> 深耕一线商业 CG、游戏宣传片与独立动画全流程创作十余年，熟悉从编剧、分镜、动画制作到后期统筹的完整工业管线；过往作品与一线实战分享欢迎前往 [B 站主页（二次元bug）](https://space.bilibili.com/256773874) 查看。

亲手跑完传统 CG 十几道工业工序后，我太清楚创作者的痛点：环节太重、层层传话意图走样、改一秒镜头整条管线推倒重来；而走进 AI 时代，市面上大多数工具又在逼艺术家**盲目抽卡**——角色跑偏、分镜断裂、审片没法像动画室那样画红蓝铅笔、故事板没法顺手拖一拖直接切进时间轴看节奏。

**工具本身每天都在变简单，真正稀缺的永远是创作者的“导演思维、审美底盘”与“清楚知道自己想要什么”的判断力。**

于是我利用业余时间，**把这十几年积累的全流程导演经验、分镜统筹方法与审片标准拆解成需求，用 AI 结对开发，一点点敲出了这座《导演工作台》**——它不抢创作者的位置，只负责把「创意 → 剧本 → 分镜 → 资产 → 无限画布 → 故事板 → 时间轴 → 审片 → 配乐」整条动画管线无缝串起来。

- **坦诚说明**：我不是科班出身的程序员，本仓库代码全部以“跑通真实动画短片全流程、让导演顺手干活”为第一目标，架构上难免有不够优雅的地方。如遇 Bug 或有更好的流程建议，欢迎在 [Issues](https://github.com/Jackiepph/director-workbench/issues) 理性交流（仓库主线代码仅由作者本人审阅维护）。
- **为什么免费分享**：在 AI 时代，软件外壳并不稀缺，真正珍贵的是创作者的好故事与视听审美。我没打算靠这款工具卖会员做商业化，干脆免费开源出来，希望能给同在探索的动画人、高校同学与独立创作者一点启发和助力。
- **防骗提醒**：本软件在 GitHub 官方渠道**永久免费、无任何功能解锁限制**，严禁任何形式的商业售卖、闭源换皮或课程捆绑，谨防闲鱼 / 淘宝付费倒卖上当。

> **“繁琐的工作交给 AI，把创作留给热爱。行动起来，迈出第一步，哪怕结果惨不忍睹，那也是进步！”** —— 二次元bug

---

## 全流程核心能力（00 创意 → 09 声场配乐）

| 阶段 / 模块 | 解决的导演痛点 | 核心功能 |
| :--- | :--- | :--- |
| **00 创意 · 01 导演红线** | 防止 AI 擅自篡改角色设定与世界观 | 创意板、视觉锚点、导演红线锁权（锁定字段系统与 Agent 绝不越界代填） |
| **02 专业剧本 · AI Diff** | AI 改剧本总是一锅端覆盖原文 | 专业编剧模式、正文批注、AI 润色按区块生成 Diff 由导演逐条采纳或否决 |
| **03 分镜头脚本** | 写完分镜还要手动整理资产清单 | 14 列工业分镜表、一键从分镜拆解角色/场景/道具资产卡片 |
| **04 资产卡片墙** | 角色/场景多版本混乱、换图断联 | 7 大资产分类、六槽无损切换主备素材、公共资产库跨项目复用 |
| **七段式提示词库 · 内置无限画布** | 提示词零散易穿帮、换平台要重写 | 内置**通用电影级「七段式」导演提示词引擎 v2.0**（1 抬头 + 7 模块拼装、八大导演铁律、**8 项实时自检**含时间码/中文语速/外置配乐纯净扫描、三种素材引用格式一键互转与 AI 导演改稿规则），实时绑定 `{{title}}/{{camera}}/{{character}}/{{scene}}` 字段并直通无限节点画布 |
| **05 故事板 · NLE 时间轴** | 静态分镜看不出剪辑节奏 | 拖拽卡片排序、一键切入专业非编时间轴（入出点裁剪 / 刀片切分 / 音频峰值波形 / SRT 导出）、SVG 多版编排对比 |
| **06 专业审片台 & 配方复用** | 普通播放器没法像动画室那样审片 | **上一帧洋葱皮叠加**、`2.39:1 / 16:9 / 三分线` 安全框、**画面手绘红青帧批注**、A/B 卷帘对比、双 Take 同帧精审、一键复用镜头配方 |
| **07 成片 · 逐帧拉片审片室** | 审片没法逐帧手绘反馈、多版母版混乱 | **整片母版 / 已通过单镜池 / 拉片学习库**三库分治、**逐帧动画画笔涂鸦 + 前后帧洋葱皮 + 停留帧数控制**、精准帧步进与时间码标记、独立导入本地影片拉片学习与 Markdown 笔记导出（DI 调色管线已就绪） |
| **08 外部平台直连** | 不同 AI 平台割裂、素材散落各处 | 外部画布与主流网页端 AI 工具内嵌直连、全源生成历史统一归档并一键送回任意卡片 |
| **09 声场配乐台** | 短片找不到贴合节奏的配乐 | **V7 统一电影连奏引擎**（纯原声电影 / 宣传片史诗 / 现代流行三风格一键无损切换、流淌/半速/加速织体、一键换旋律与重编）、可视化动态留白与单轨音量包络、原声波形对白自动避让、本地 MP3/WAV 参考曲 DSP 扒风，支持最长 **360 秒** 48kHz 立体声导出 |
| **全局神经流图 & 血缘引擎** | 改一个资产，不知道影响了哪些镜头 | 全局神经流图、跨环节血缘传播（上游一改下游自动标“待重审”）、`Ctrl+K` 模糊命令面板、50 步全局 Undo/Redo |
| **自由模型路由 & 私有协作** | 被单一模型厂商绑死、多人协同难 | 支持接入任意 OpenAI 兼容协议 / 本地模型 / 主流平台，20 项创作环节各自独立路由，可选 NAS 私有云协作与零知识加密保险库 |

---

## 快速开始

### 方式一：普通创作者 / 动画人（推荐，双击即用）
无需安装 Node.js 或任何开发环境：
1. 前往右侧 **[Releases 页面](https://github.com/Jackiepph/director-workbench/releases)** 下载最新版 **`DirectorWorkbench-V1.37-win-x64.zip`**（已内置完整 FFmpeg）；
2. 解压到本地任意目录，双击 **`导演工作台.exe`** 即可启动；
3. 点击顶部 **`工具 → API 设置`**（或左下角状态栏 `API` 入口），填入你自己的任意 OpenAI 兼容大模型 API Key，即可开始创作。

> 如 GitHub 下载速度较慢，也可加入 QQ 交流群 `1135832438` 获取国内高速分流包与使用交流。

### 方式二：从源码本地运行（仅限个人学习与非商用研究）

**环境要求**：Windows 10/11 x64 · Node.js 20+（须严格遵守本仓库 [非商用许可协议](./LICENSE)，严禁任何商业改造、换壳售卖或付费分发）

```bash
# 1. 克隆仓库
git clone https://github.com/Jackiepph/director-workbench.git
cd director-workbench/director-workbench-app

# 2. 安装 Electron 依赖
npm install

# 3. 放入 FFmpeg（详见 director-workbench-app/bin/README.md）
# 将 Windows x64 版 ffmpeg.exe 放置到 director-workbench-app/bin/ffmpeg.exe

# 4. 启动桌面端
npm start
```

打包绿色免安装压缩包：
```bash
npm run dist
```

---

## 📱 手机伴侣端与私有云协作（可选进阶）

出门在外、通勤或睡前冒出好点子时，可以搭配本仓库内置的 **手机灵感伴侣端（PWA / Android）** 与 **私有云服务端**，把碎片灵感直接送回桌面工作台：

- **核心能力**：
  - 随时用手机图文速记灵感，**支持断网离线暂存**，联网后自动同步回桌面端「00 创意板」；
  - 支持**剪贴板一键导入**（自动识别首行标题与 `#标签`）、导入文本/Markdown 备忘录，以及手机系统「分享」菜单直传；
  - 自适应布局：普通手机单栏速记，平板 / 折叠屏展开态自动切换双栏管理；
  - 零隐私上传：完全部署在你自己的电脑、家用 NAS（群晖 / 飞牛 / Docker）或私有服务器上，端到端加密同步，不经过任何第三方服务器。

### 推荐用法（免装包 PWA，iOS / Android / 鸿蒙通用，强烈推荐）
1. 在局域网主机或家用 NAS 上部署 `director-cloud-server`（支持 Docker 一键启动，详见 [director-cloud-server/DEPLOY_NAS_LUCKY.md](./director-cloud-server/DEPLOY_NAS_LUCKY.md)）；
2. 手机浏览器打开 `https://你的服务器地址:8443/mobile/`，点击浏览器菜单 **「添加到主屏幕」**，即可生成带独立图标的全屏 App，且后续升级服务端后手机打开自动就是最新版、免重复安装；
3. 在桌面端《导演工作台 · DWB》顶栏点击 **「云端」**，填入同一服务器地址与账号即可双向同步。

> **关于 Android `.apk` 安装包**：手机端功能目前仍在持续打磨中，暂不需要普通用户自己折腾编译环境；待后续手机端迭代完善后，作者会直接打包现成的 `.apk` 安装包随版本一起上传到 **Releases** 供安卓 / 鸿蒙用户一键安装（熟悉 Android 开发环境的开发者也可参考 [director-mobile-app/BUILD_APK.md](./director-mobile-app/BUILD_APK.md) 自行构建）。

---

## 仓库目录结构

```text
director-workbench/
├── director-workbench-app/   # Electron 桌面端主程序（核心代码）
│   ├── main/                 # 主进程模块（项目管理、媒体服务、公告检测、AI 网关、云同步等）
│   ├── preload/              # 安全 IPC 预加载桥接
│   ├── renderer/             # 渲染层界面与核心导演功能模块（审片台、NLE、配乐台、画布等）
│   ├── scripts/              # 源码启动与绿色版打包脚本
│   └── bin/                  # FFmpeg 放置说明（源码仓不含 >100MB 二进制）
├── director-cloud-server/    # 可选：私有局域网 / NAS 协作服务端
├── director-mobile-app/      # 可选：手机端伴侣同步工程
├── docs/assets/              # 界面展示图与赞赏码素材
├── notice.json               # 软件内远程公告与版本更新配置文件
├── LICENSE                   # 非商用开源许可协议
└── README.md
```

---

## 使用边界与免责声明

- 本工具为作者个人业余维护的免费开源作品，**不提供一对一技术客服与商业 SLA 承诺**；
- 所有 AI 生成能力均需用户自行配置第三方 API Key，本软件不内置任何付费模型额度，也不会收集或上传你的本地项目与密钥；
- 如体验不符合你的工作习惯，直接删除目录即可（零注册表污染）；遇到问题或有好点子，欢迎通过 [GitHub Issues](https://github.com/Jackiepph/director-workbench/issues) 理性交流。

---

## 开源许可（非商用）

本项目采用**非商用开源许可**（详见 [LICENSE](./LICENSE)）：
- ✅ **允许**：个人动画创作、学习研究、非商业用途的免费使用、修改与二次分享（须保留原作者 `二次元bug` 署名及本仓库链接）；
- ❌ **禁止**：任何形式的商业售卖、闭源换皮打包售卖、闲鱼/淘宝等平台付费分发，或作为付费课程/会员服务的捆绑卖点。

---

## 🙏 致谢与灵感来源

- **声场配乐台设计灵感**：声场配乐台中「按电影配乐手法交互式编曲」的创意灵感启发自 X 平台创作者 **[@cashinmyhouse（CASH 卡师）的分享](https://x.com/cashinmyhouse/status/2130897803467723050)**，特此诚挚致谢！本模块的全部界面交互、多轨编曲与音频合成引擎代码均由本项目独立设计与实现（不包含原帖提示词原文）。
- **内置采样音源**：声场配乐台内置的 85 组实录乐器采样源自开源 CC0 项目 **[VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE)**（Sam Gossner、Simon Dalzell、Elan Hickler / Soundemote）。

---

## ☕ 支持与交流

- **作者**：二次元bug（一位在 AI 时代探索的动画人）
- **官方宣传片**：https://www.bilibili.com/video/BV1LPU6zkEFi/
- **B 站主页**：https://space.bilibili.com/256773874
- **QQ 开源交流群**：`1135832438`（欢迎动画同行与独立创作者交流使用心得、分享作品）

工具永久免费开源，无任何功能限制。如果它曾帮你省下几个熬夜抽卡的夜晚，欢迎随缘请导演喝杯咖啡 ☕：

<div align="center">
<table>
  <tr>
    <td align="center" width="240">
      <img src="docs/assets/qr-wechat.png" width="180" alt="微信赞赏码" /><br/>
      <b>微信赞赏</b><br/>
      <sub>随缘投喂一杯咖啡</sub>
    </td>
    <td align="center" width="240">
      <img src="docs/assets/qr-alipay.png" width="180" alt="支付宝支持" /><br/>
      <b>支付宝支持</b><br/>
      <sub>支持继续做动画与工具</sub>
    </td>
  </tr>
</table>
</div>
