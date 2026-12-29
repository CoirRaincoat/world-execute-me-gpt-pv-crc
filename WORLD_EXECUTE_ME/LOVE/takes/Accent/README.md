# Accent · 重拍微调

这一次微调时间、红光路径和旋叶内侧的间隙。由同一颗红光领路，先在词向量间找到通道，让观众在分流中看清 still 被选中，随后与四叶会合。乘号把两侧的数合成一个结果，最后把视线还给追到下一句话的红光。镜头经过细拍时继续滑动，让红光的方向变化和画面里的运算承担重音。

[带声试片](studies/Accent-shot.mp4) · [左 Breath 右 Accent](studies/Accent-vs-Breath.mp4) · [完整试稿](LOVE-Accent.mp4) · [同帧切换](../../index-accent.html)

### 节奏

试片从正片 F431 开始，60 fps，共 429 帧。核听工程已有音轨，按 44.1 kHz 采样，以 147 个采样的步长比较四个频带的能量上升，选出几处主音。表中显示试片时间，帧号为正片帧号。

| 试片 | 估计起音 | 动作 |
| --- | --- | --- |
| 1.90 秒 | F544.8 | 红光在两柱间转向。镜头继续穿行，近处数位掠过后放缓，原来的四路分流完整保留。 |
| 3.73 秒 | F655.4 | 红光沿弧线滑入四片叶的中心。叶面持续转动，主算式在 F670–689 完整显示。 |
| 4.67 秒 | F710.6 | 两翼小数退去，红光带着结果交回下一句。数值在 F698–711 完整显示。 |

[时间曲线](tempo.cjs) 使用各节点共用切线的插值，保持相机连续推进。中间 F683 的运动交给后层字带，光点停在乘号附近。延续 Breath 的 20 帧完整算式、14 帧完整乘积和原来的 home 入场。

### 实片核验

独立盲审和美学指导初看后都指出红光在 F653–655 压到橙叶尖。把滑行起点前移，红光向上绕，内缘适当让开。复审看到红核从叶尖内侧进场，F665 标签隐去，下一行算式接上。核验为导出片顺序抽帧和重点逐帧检查，音轨另行原速核听，未作实时音画同步盲审。

相对 Breath，重新绘制 [523,572) 和 [626,726)。其余 4300 帧视频包、其中 54 帧折面分流以及完整 AAC 和解码音轨保持一致。默认播放器仍沿用原入口。

[关键帧](studies/accent-frames.jpg) · [接缝](studies/accent-joins.jpg) · [校验记录](verification.json)

在本目录使用原项目的 Node.js 与 Python 环境重建，依赖相邻版本的渲染组件与原片。

```powershell
$py = (Resolve-Path '..\..\..\..\.venv\Scripts\python.exe').Path
$ff = & $py -c "import imageio_ffmpeg as ffmpeg;print(ffmpeg.get_ffmpeg_exe())"
node render.cjs $ff batch
& $py -B assemble.py
& $py -B verify.py
& $py -B preview.py
& $py -B dailies.py
```
