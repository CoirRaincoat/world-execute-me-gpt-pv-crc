# Inlay · 字节与轮廓
已选定 [Inlay 完整 Demo](LOVE-Inlay.mp4) 为[默认播放器](../../index.html)的当前版本。以 Phrase 为基线，仅采用分层走线电路板。角色保留原侧脸，A、B、C 均归档为试稿。后续制作沿用原角色路径。

### 电路
光刚接通时像一张安静的符号表，字线选中 10，左右互补的两路中只有存储值对应的一路通亮。读出脉冲绕过其他字，八个列值依次落下，三个 1 接成 I。以光在各层之间的投影解释深度。保留尖括号、冷紫雾面、红光和上一镜的速度，避免实体接插件和机械厚边。

### 人物
保持现片无表情的侧影、发束、角和耳坠。观众在月海中先从鼻尖、下颌与发梢间的留白认出她，视线再回到耳坠。以相同机位检查深色逆光与浅色受光的侧影。参考图只用来讨论气质，三种备选均从自己的角色向量路径出发，不将未定稿的人物写回正片。

### 本轮查看入口

- [电路调整后的 Demo](LOVE-Inlay.mp4) 以 [Phrase](../Phrase/LOVE-Phrase.mp4) 为底片。只替换 F140–319，保留其余 4269 帧的原始视频包和全部音频。F180 前后减淡偏斜的上两行回线，F197 左右随镜头转正恢复。F216 可以顺着两种颜色分辨每一列的走向。参看 [单镜](studies/Inlay-board.mp4)、[新旧同步对照](studies/Board-compare.mp4) 和 [3.60 秒细节](studies/Board-detail.jpg)。
- [侧脸同帧对照](studies/Profiles.png) 从左至右为原版、短鼻柔颏 A、斜颌 B、轻微上扬 C。上排 F3543，下排 F1414。[动态对照](studies/Profiles-motion.mp4) 采用 F1300–1444 同步局部取景。左上原版，右上 A，左下 B，右下 C。局部取景用于看轮廓，部分时间外围的文字和头饰会出框。三版均只在独立预览进程中切换，未改共享角色及正片。
- 独立审片和美学指导均指出斜入画时上两排支路与旧画面重叠。压低支路亮度之后，一位抽查 0.90–1.40 秒，另一位查看同时间段的 31 帧。初看时一位偏向 B 的小尺寸辨识度，另一位偏向 A 的柔和程度。已将抬颌后的颈影尖角收回轮廓，修补鬓角和颌根接缝。复验四宫格时，独立审片在两个缩小尺寸抽查，另由美学指导逐帧复看 B 的鼻唇和下颌。0.35–0.45 秒的金线会掠过三版嘴边，B 在这个瞬间的轮廓分辨度较好。画面按帧检查，片段另行核听，未做全片实时音画联审。
- [整片校验](verification.json)、[电路短片校验](studies/preview.json)、[侧脸短片校验](studies/profiles.json) 均从成品解码检查。

### 在本目录重新生成

使用工程的 Node 24 和带有 PyAV、Pillow、imageio-ffmpeg 的 Python 环境，将 `NODE_PATH` 指向包含 `@napi-rs/canvas` 的目录。

```powershell
$ff = python -c "from imageio_ffmpeg import get_ffmpeg_exe;print(get_ffmpeg_exe())"
node render.cjs $ff batch
python -B assemble.py
python -B verify.py
python -B preview.py
```

只调整侧脸时修改 `profiles.cjs`，再单独运行 `python -B profiles.py`。渲染时随 `profile-stage.cjs` 加载原有动画，保留角、发丝摆动、耳坠、头饰、机位和光效。

