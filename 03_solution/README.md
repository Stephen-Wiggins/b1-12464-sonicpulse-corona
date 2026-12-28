# SonicPulse Canvas · v13 #12464 · 日冕 CORONA · 参考工程

将钢琴送入左右交替的三次延迟，间隔为 0 至 8 个十六分音符，0 旁通。每次回声必须采用干声副本，不能在回读时再次叠加。画面同步画出相应延迟的钢琴光环，切到磁力线时以开放线圈取代暗日盘。

src/data.ts 直接引用同仓输入。instruments.ts 用振动模态、叠加振荡器和多路反馈混响合成音色。score.ts 编排声部并处理总线，audio_synth.ts 合成 PCM 与输出 WAV，beat_detector.ts 从采样拍点计算速度，fft_ring.ts 以 Hann 窗及基二 FFT 分析混音。theme_palettes.ts 提供色板，scene.ts 生成本题专属构图，drawing.ts 为绘图原语，main.ts 负责交互及 Web Audio。无音频设备时以单调时钟推进，两个时钟都定位到整数帧。

浏览器控制台可用 window.seekMs(1000) 或 window.seekFrame(24) 暂停定位，用 window.__SONIC__ 读取冻结快照。window.audioWav() 返回当前完整混音的 Base64 WAV。输出默认片见根目录，构建和重渲染步骤见 SETUP_ENV.md。


日食光环的长度响应 64 个频段。切换到磁力线后，天空中央保留透光空间，两束开放曲线取代暗月。

light.ts 记录绘制时使用的频段、基准长度、增益和实际长度。window.__spectrum__ 返回最近一帧这些参数的副本。水面渲染与背景使用同一套缩放和平移参数。
