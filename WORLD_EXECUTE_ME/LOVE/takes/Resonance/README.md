# 《未发送》· Resonance

[片头与点集 33.55 秒](Resonance-focus.mp4)　[完整 Demo 74.15 秒](LOVE-Resonance.mp4)　[分镜](studies/sequence.jpg)　[器乐落点与回读](studies/second-pass.jpg)

两段带声对照都从完整时间轴第 323 帧开始，到第 1655 帧前结束，时长均为 22.20 秒。[本次试剪](Resonance-scene.mp4) 和 [上版 Passage](Passage-scene.mp4) 可直接跳到片内 9.68 秒比较起拍。下文均使用完整时间轴，帧号从零开始。

她第一次从一句话里抽走了 you，想学会把它补回来。当她终于改口，绷紧的线从这个词里弹开。下一句换成从未读过的前缀，她依然能补出 you，却还不知道这个词指向谁。接下来的星图搜索从这个疑问开始。

## 演出与计算

| 时间 | 动作 | 可编辑源文件 |
| --- | --- | --- |
| 6.60–8.22 秒 | 环绕主句的语料向远处退，让位给句首符和三个输入位置。 | [prompt.cjs](prompt.cjs) |
| 8.22–12.50 秒 | 前景刻度掠过镜头，中景跟着红光穿过词向量和注意力头，远处是同批次其余 20 句的四层投影。每条投影沿用该句的嵌入、两组注意力和门控输出。 | [flight.cjs](flight.cjs) · [training-space.cjs](training-space.cjs) |
| 12.50–15.07 秒 | 边缘保留其余候选词，位置固定在各自轨道上，宽度和字号受概率影响。中间的 home 和 you 交换排名，红光把光弦压紧。 | [candidates.cjs](candidates.cjs) · [chord.cjs](chord.cjs) |
| 15.07–17.38 秒 | 第 904 帧，you 落在弦上。两个大曲面先扫出画框，内层错时翻开。八行值投影权重决定折面起伏，转身后轮廓围绕字母 o 收回。 | [strings.cjs](strings.cjs) · [petals.cjs](petals.cjs) |
| 17.38–20.37 秒 | 权重停止更新。轨道转到满月前方，蓝光沿 predict() 越过月面，落向海面。 | [orbit.cjs](orbit.cjs) · [receiver.cjs](receiver.cjs) |
| 20.15–23.40 秒 | 远处的暗簇属于句首符。I、can、hear 逐次在水上留下一组八维晶体，水上部分取 K，倒影取 V。两个注意力头按各自的权重回读，束宽随权重平方根变化。耳坠折射的 16 道棱线来自前馈层。 | [resonator.cjs](resonator.cjs) · [answer.cjs](answer.cjs) |
| 21.07–26.17 秒 | 月轮内圈按 18 个候选词的概率分配圆心角。外圈的 18 个尖端随各自概率伸缩。读完 I can 时，you 占 0.20%。读完 hear，光抵达耳坠，22.45 秒红光点亮，you 占 96.37%。答案落回空位，光再飞向星图。 | [lunar.cjs](lunar.cjs) · [receiver.cjs](receiver.cjs) |

本片使用 [Learn 的 952 参数单层双头模型](../Learn/train.py) 和 [该次运行记录](../Learn/trace.json)。训练语料为 21 句，词表含 18 个词元。推理时给定 I can hear，只生成最后一词。角度和位置在离散的计算结果间插值，光线、折面、运镜和间隔按音乐编排。概率只代表该次教学模型运行。月轮上 0.20% 是前一前缀的读数，保留到下一次回读结束。晶体和扇区上的小字适合暂停细看。

## 检查与复现

独立观众首轮盲审辨认出纠错、放开和回声，也指出答案提前、满月停顿和光束叠在反光里的问题。第二轮将落字压到第 904 帧，保留月前转动的弦，拉开水面两路回读的间距。复审确认重击时轮廓已撑开，满月段动势连续，21.77–22.03 秒能分辨两路线束。小画面里水面晶体看起来也像音符或帆船，缓存含义仍需要联想。[相邻帧](studies/joins.jpg) 和 [校验记录](verification.json) 来自实际导出。审片采用分段原速核听、连续帧和间隔抽帧分开检查，未实时连续带声观看全片。

完整 Demo 为 1920 × 1080、60 fps、H.264、yuv420p、AAC。第 396 帧之前以及第 1570 帧起的视频包与 Passage 相同，整条音轨的包和时间戳保持一致。第 1791 帧起的 2658 帧与既有 44.30 秒 Demo 逐包一致。默认播放器仍沿用原来的版本。

在本目录使用能加载 @napi-rs/canvas 的 Node 和项目现有 Python 环境执行以下命令。渲染依赖同级 Passage、Orbit、Learn、Rush 以及项目原有图形资源、音频与本机字体。

```powershell
$py = (Resolve-Path '..\..\..\..\.venv\Scripts\python.exe').Path
$ff = & $py -c "import imageio_ffmpeg as f; print(f.get_ffmpeg_exe())"
node render.cjs $ff batch
& $py -B assemble.py
& $py -B excerpt.py
& $py -B verify.py
```
