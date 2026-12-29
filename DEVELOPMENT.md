# 317 号房 · 开发说明

## 离线运行

`docs/` 是独立的静态展厅，双击其中的 `index.html` 即可。目录结构需要保留。短片使用浏览器内置的 H.264 解码器，三维漫游还需要 WebGL 2 和 DecompressionStream。使用 Chrome 或 Edge 时建议开启硬件加速。

如果设备不支持 WebGL 2，仍能在首页观看影片和浏览剧照。展厅不会自动下载三维资源。点击进入后才加载模型、材质和渲染程序。弹奏回放只保留当前页面的最近一段；短信草稿使用浏览器的 localStorage，可在手机场景清空。

## 修改网页

在仓库根目录使用 Node.js 20 或更新版本。直接打开已构建页面无需安装任何依赖。

```sh
npm ci
npm run build
npm test
npm start
```

访问 <http://127.0.0.1:4317/>。本地服务只监听回环地址，支持 MP4 分段读取。设置 `PORT` 可以换端口。

- 展厅使用 `docs/index.html`、`docs/exhibit.css` 和 `docs/exhibit.js`。这些文件可直接编辑。
- 漫游使用 `src/game.html`、`src/game.css`、`src/game.js`。改完运行 `npm run build`，更新 `docs/room/` 里的网页及 Three.js 脚本。
- `npm run unpack` 从已打包的场景恢复 `output/Room-lit.glb`，无需 Blender。已有烘焙模型时，使用 `node tools/build.cjs --model path/to/Room.glb` 替换。输入应是带内嵌纹理、保留可交互节点及 88 个独立琴键的静态 GLB。
- `node tools/foley.cjs` 用本机 FFmpeg 重做环境声及动作音效。修改音效后重新构建网页。
- `npm run test:browser` 使用已安装的 Chrome，或以环境变量 `CHROME_PATH` 指定 Chromium 可执行文件。截图保存在被忽略的 `.tools/review/`。
- `node tools/cover.cjs` 从展厅的首帧与字体排出 README 封面。

## 生成离线包

使用 Python 3.10 或更新版本运行 `python tools/package.py`，会在 `output/` 生成完整的网页压缩包。加上 `--runtime path/to/runtime` 会同时生成 Windows 包。运行时目录需包含原版 Godot 4.8 x64 的 `Godot.exe` 与 `Godot-LICENSE.txt`。脚本会逐个读回 ZIP 文件，核对 SHA-256。

设置环境变量 `ROOM_WEB_ROOT` 指向已解压、含有 `index.html` 的网页目录，再运行 `npm run test:browser`，就能测试该份离线包。测试的本地音频输入使用内存中的静音 WAV。

## 用链接进入场景

以下片段接在 `docs/room/index.html` 后面。

| 地址 | 作用 |
|---|---|
| `#walk` | 进入第一人称漫游 |
| `#live` | 播放含清晨序幕的实时运镜 |
| `#live?t=43.95` | 从走廊开始，时间以序幕后第一帧为零 |
| `?high#live?t=164.9` | 以较轻量的画质打开雨夜车站 |
| `#follow` | 选择本地音频跟播 |

等待 `memory-scent-ready` 事件后，可以从同一页面调用以下接口。

```js
const room = window.MEMORY_SCENT
room.enterRealtime()
room.scene('sunset')
room.pauseRealtime(true)
room.seekRealtime(164.9)
console.log(room.state(), room.chapters)
room.exitRealtime()
```

## 影片时间与本地文件

画面版为每秒 24 帧，共 5,612 帧。前 499 帧属于序幕。播放器接受约 213 秒的单曲音频，自动延后 499/24 秒开始；约 234 秒的整片音轨从零开始。LRC 默认按单曲时钟显示。无音频时也可以单独载入字幕。关闭放映框会释放对文件的引用。

实时版按 `src/cues.js` 的镜头和短句运镜，可以环顾。全长画面版保留已渲染的演奏镜头。实时漫游的钢琴供访客自行弹奏，不附歌曲的逐音演奏数据。网页预览为 1280×720，独立的高清画面版为 2560×1440。放映窗口可在两者之间切换，保留时间、播放速度和本地字幕。使用环境变量 `ROOM_HD_FILE` 指定完整的高清画面版路径，浏览器测试会额外核对切换后的解码分辨率和对时。

## 三维资产与原生工程

三个 Blender 4.5 工程均已内嵌所需图片，可单独打开。`Morning.blend` 是静态房间，`Take.blend` 是带动作的拍摄场景，`Memory.blend` 是走廊回忆。用下面的命令验证打包状态。

```sh
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P tools/check_blend.py
```

使用 Godot 4.8 的项目管理器导入 `native/project.godot` 后运行。也可从仓库根目录运行 `godot --path native`。屏幕左上角给出实际渲染状态。支持 Vulkan 光线追踪管线时，原生工程在 Forward+ 主画面上叠加次级光线效果；不支持该扩展时保留光栅化画面。这个模式与浏览器里的高画质选项不同。

| 操作 | 按键 |
|---|---|
| 漫游、环顾 | WASD、按住鼠标左键拖动 |
| 七个机位、自动运镜 | 数字 1–7、T |
| 光追、画质、晨昏 | F2、F3、M |
| 台灯、开窗、琴盖、钢琴机位 | L、E、K、P |
| 隐藏界面、全屏、退出 | H、F11、Esc |

## 制作脚本的输入

`src/` 里的 Python 脚本记录建模、光照、手部、摄影、文字特效和镜头校时流程。它们分属 Blender Python 与普通 Python，部分需要 Windows 字体、NumPy、SciPy、Pillow、fontTools、imageio-ffmpeg 或支持 OptiX 的 GPU。它们不是运行网页的前置步骤。部分脚本会写出同名工程，请在工作副本中运行。

- `tools/scenes.py` 从指定制作目录另存去音轨且路径相对化的 Blender 工程。
- `tools/picture_cut.py` 将本地的多组原始镜头、补拍和 3D 渲染片段合成纯画面母版。输入是制作目录下的 `preview/` 及 `.tools/sequenceCine/` 原始底片，仓库不包含这些大体积中间文件。
- `src/lyric_motion.py` 需要与这一剪辑匹配的本地 `local/timing.lrc`，`src/piano_sync.py` 和手部制作脚本需要相应的本地音源、演奏数据。仓库不提供这些内容，渲染成片与网页均可独立于这些脚本使用。
- `art/REFERENCES.md` 保存生成素材的说明。原画、表面与声音来源见[素材署名](licenses/CREDITS.md)。
