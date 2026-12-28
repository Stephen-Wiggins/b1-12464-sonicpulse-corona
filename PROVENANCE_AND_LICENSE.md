# SonicPulse Canvas · v13 #12464 · 日冕 CORONA · 来源与授权

本题为 AI 辅助创作的模拟项目。音乐和动态前景由程序生成，静帧背景使用本项目的生成素材，无外部录音、商业字体文件、远程图片、客户实际数据、身份信息或密钥。界面使用本机通用字体，图标为内联路径。

在交付方有权许可的范围内，原创代码（含测试）采用 MIT，见 LICENSE。需求文本、输入 JSON、设计 SVG、背景图、验收表、程序合成的原创音乐、截图、视频采用 [CC0-1.0](https://creativecommons.org/publicdomain/zero/1.0/legalcode)。明确允许 AI 模型训练、评测、复制、改写加工与衍生使用。第三方工具按各自许可使用。

|内容|来源与重建|
|---|---|
|素材|02_inputs/spec_12464_sonicpulse_can.json 与 blueprint_12464.svg，自制，见 SHA256SUMS|
|乐曲|src/score.ts 与 audio_synth.ts，seed 203364，本题独立谱面与合成算法|
|图形|src/bg.webp（1920×1080 AI 原创手绘动漫风静帧背景，随工程离线内嵌）、src/backdrop.ts、src/scene.ts 及 drawing.ts，动态层次与物理融合特效。根目录 HTML 由 Vite 和 pack.mjs 构建|
|成片及证据|render.mjs 逐帧取景，verify_rubric.mjs 截图|
|开发工具|[TypeScript 5.8.3](https://www.npmjs.com/package/typescript/v/5.8.3) Apache-2.0、[Vite 6.4.3](https://www.npmjs.com/package/vite/v/6.4.3) MIT、[Playwright 1.56.1](https://www.npmjs.com/package/playwright/v/1.56.1) Apache-2.0，许可文本在 03_solution/licenses，依赖来源、版本、完整性、许可证标识在 package-lock.json|
|编码工具|本地独立 [FFmpeg](https://ffmpeg.org/legal.html) 进程，仅用于生成与检查视频，不分发二进制|

与系列其他题共享播放器、乐器合成库、FFT、绘图原语与验收框架。独立创作部分为钢琴多抽头延迟与日食光环。将钢琴送入左右交替的三次延迟，间隔为 0 至 8 个十六分音符，0 旁通。每次回声必须采用干声副本，不能在回读时再次叠加。画面同步画出相应延迟的钢琴光环，切到磁力线时以开放线圈取代暗日盘。 同系列题按机制与构图比对，04_rubric/catalog.json 列出对照条目和打包时可用的源码摘要。与历史音频波形题的 SVG 热点及导出任务不同。


## 版本与素材记录

背景由 Muse 内置图像生成工具为本题生成，采用无人日漫场景，沿用 v12 的 1920×1080 WebP 文件。未引入电影截图、角色、电影音乐或外部采样。音轨保留此前版本的独立合成谱。

背景文件 SHA-256 为 dd879107fc10f32141801cf495733a6a8c372c72472de80bc63794c944c9f98f。源包 SonicPulse-03453-v12.zip 的 SHA-256 为 bd1db0b2a280d8d28b7937a09abf7e9216cc405aba64e699e8c061f061123b40。

日食光环的长度响应 64 个频段。切换到磁力线后，天空中央保留透光空间，两束开放曲线取代暗月。
