# 记忆嗅觉 · 317 号房

本项目是受 Top Barry 同名歌曲启发的独立三维视觉习作，与艺人、厂牌没有官方关联。画面版没有附带歌曲录音。音频与 LRC 选择器读取访问者自行提供的本地文件，不上传文件，不写入仓库。手机里的草稿只写入所在设备的浏览器存储，可在手机场景清空。

## 画面与代码

- 房间、长廊、教室、车站和天台由本项目的 Blender、Three.js 与 Godot 场景生成。海报、明信片、界面、光照和粒子为本项目的场景设计。部分植被、校园背景和明信片图像来自生成式图像工具，创作记录保存在仓库的 `art/REFERENCES.md`。
- Three.js r180 及附加模块遵循 [MIT 许可](three.txt)。手部基础网格采用 Amazon 的 WebXR 手部资源，保留[原始许可](hands.md)，在工程内重新绑定并制作了动作。
- 室内表面用了 [Poly Haven](https://polyhaven.com/textures) 的 oak_veneer_02、brown_leather、wood_table_001、rough_linen、white_plaster_02 和 wood_floor 材质。工程调整了缩放、色调和粗糙度。
- 标题字采用 Noto Serif SC 的精简字形集，保留 SIL Open Font License 1.1。字体源文件署名 © 2017–2023 Adobe，许可文本见网页目录 `assets/OFL.txt`。其余字体使用系统回退。

## 声音

- 钢琴单音采用 Alexander Holm 的 [Salamander Grand Piano](https://github.com/Tonejs/audio/tree/master/salamander)，遵循 [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)。琴键触发采样时会对音高、音量、声像和释放时间进行调整。
- 网页与原生工程使用的房间底噪、风、水、脚步、琴盖、窗扇、按键和唱片表面声由项目脚本 `tools/foley.cjs` 合成。
- 录音、歌词和原作的权利仍归各自权利人。这里不提供原曲、伴奏、曲谱或整曲演奏数据。未对第三方素材另行授予许可。
