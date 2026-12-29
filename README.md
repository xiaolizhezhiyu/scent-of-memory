<p align="center">
  <img src="docs/assets/cover.jpg" width="100%" alt="记忆嗅觉 · Scent of Memory，清晨六点十七分的 317 号房">
</p>

<p align="center"><strong>一部可以走进去的三维短片</strong></p>
<p align="center">推开窗，掀起琴盖。那张没寄出的明信片，背面还写着「十二点半」。</p>

<p align="center">
  <a href="https://github.com/xiaolizhezhiyu/scent-of-memory/releases/latest/download/Room-317-Web.zip"><strong>下载离线漫游版</strong></a>
 　·　<a href="https://github.com/xiaolizhezhiyu/scent-of-memory/releases/latest/download/Room-317-Picture-1440p.mp4">下载 1440p 画面版</a>
 　·　<a href="https://github.com/xiaolizhezhiyu/scent-of-memory/releases/latest/download/Room-317-Windows-RTX.zip">Windows 光追版</a>
 　·　<a href="https://github.com/xiaolizhezhiyu/scent-of-memory/releases/latest">所有版本</a>
</p>

---

## 进入 317 号房

下载 **Room-317-Web.zip**，完整解压后打开 <code>index.html</code>。已克隆仓库的读者可以直接打开 <a href="docs/index.html"><code>docs/index.html</code></a> 对应的本地文件。首次进入三维场景时，浏览器会解压模型并编译着色器。

- **自由漫游**　走到水池、窗边、钢琴、明信片、手机、书桌、床边和唱片机前。点击琴键弹奏，再回放刚才的片段。
- **观看短片**　从清晨醒来，跟着镜头走过 3 分 54 秒。可以从钢琴、长廊、雨夜和晚霞直接开始。
- **实时运镜**　在主菜单进入实时场景，拖动环顾，随时暂停或切换章节。手机可以使用触摸摇杆。

另行下载 **Room-317-Picture-1440p.mp4** 后，点放映窗口的「载入 1440p」即可切到高清画面，保留播放位置。在支持展厅全屏的浏览器中，右上角的全屏按钮会保留本地字幕。

画面版没有音乐音轨。放映窗口可以选择自己的本地录音与 LRC 字幕，自动预留清晨序幕。文件仅在浏览器中读取。原曲、完整歌词、伴奏与曲谱未随仓库分发。

想看实时光追，可以下载 **Room-317-Windows-RTX.zip**，解压后双击 <code>Room-317.cmd</code>。按 <kbd>F2</kbd> 切换光追，左上角显示实际渲染状态。这个实验版聚焦宿舍内景，需要 Windows x64、Vulkan 和兼容的驱动。完整短片与回忆场景收录在离线漫游版。

## 场景手记

| 九月 · 空教室 | 午后 · 长廊 |
|:---|:---|
| ![光影落在最后一排课桌上](docs/assets/classroom.jpg) | ![被风吹起的白色窗帘](docs/assets/hall.jpg) |
| **雨夜 · 末班车** | **黄昏 · 天台** |
| ![末班车站台上的红伞](docs/assets/rain.jpg) | ![从天台看见的晚霞](docs/assets/sunset.jpg) |

## 漫游指南

| 动作 | 电脑 | 手机 |
|---|---|---|
| 移动和环顾 | <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> 移动，拖动环顾，滚轮变焦 | 左侧摇杆移动，滑动环顾 |
| 查看物件 | 点击光点，或按 <kbd>E</kbd> | 轻触光点 |
| 切换机位 | <kbd>H</kbd> 或「去往」 | 「去往」 |
| 自由弹奏 | 鼠标点击琴键，或按 <kbd>A S D F G H J K</kbd> | 轻触琴键，按 ＋ ／ − 切换八度 |
| 暂停与返回 | <kbd>Space</kbd> 暂停实时运镜，<kbd>Esc</kbd> 返回 | 点画面显示控制栏 |

## 制作工程

| 入口 | 内容 |
|---|---|
| [网页展厅](docs/) · [实时场景源码](src/game.js) | Three.js、WebGL 2、交互、镜头和光照 |
| [Morning.blend](Morning.blend) | 房间、材质、灯光和取景机位 |
| [Take.blend](Take.blend) | 第一人称序幕、手部动作和镜头动画 |
| [Memory.blend](Memory.blend) | 长廊、窗帘、明信片与午后的风 |
| [Godot 工程](native/) | Vulkan 光追实验版，按 <kbd>F2</kbd> 切换，<kbd>F3</kbd> 调节画质 |
| [构建、测试与调用](DEVELOPMENT.md) | 本地运行、章节接口、制作脚本和素材边界 |

![三维工作台](docs/assets/desk.jpg)

<sub>受 Top Barry《记忆嗅觉》启发的独立视觉习作。非官方作品。　[素材及第三方署名](licenses/CREDITS.md)</sub>
