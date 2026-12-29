# LOVE · Aperture ｜ 同一个 you

[器乐入口 · 6.17 秒](Aperture-strike.mp4)　[上一版同拍](Resonance-strike.mp4)　[片头和星图接缝 · 33.55 秒](Aperture-focus.mp4)　[完整 demo · 74.15 秒](LOVE-Aperture.mp4)

这是从 Resonance 单独导出的片头试稿。保留原播放器、上一版和已确认的 44.30 秒 demo。下文按完整版 60 fps 从第 0 帧计时，两支短片均从 13.50 秒开始。

## 镜头在这次拉远中揭示什么

近看，她只需把一句话末尾的候选词从 `home` 改成 `you`。镜头退开后，观众才能看见同一批训练语料里，另有十二句话也在等这个词。她学会了许多种说出“你”的方法，第一次推理时却仍要去找“你”究竟是谁。月轨、耳坠、星图接着讲这件事。

- **14.45–15.07 秒**　蓝点沿下划线爬进字母 o，红点从被划掉的候选词升起。两束光在重拍相遇。
- **15.07–15.47 秒**　第 904 帧起镜头在约 25 帧内从距离 420 拉至 2400 以上。十二张折页从词心向外打开，左侧以 I 开头，右侧以 We 开头。翼尖的展开速度补偿了后退产生的透视缩小。
- **15.4–16 秒**　上方先重现主句 `I still miss you`，两侧的空位依次补全。项目训练集共有 21 句，其中 13 句以 you 结尾。这里将它们按共同目标重排，表现训练语料之间的联系。模型在下一段才执行一次新输入的预测。
- **16–17.42 秒**　折页顺着同一方向卷向字母 o 的内圈，接回月轨。红、蓝两点从字心出发又分开。

主要实现见 [chord.cjs](chord.cjs)、[fold.cjs](fold.cjs) 和 [strings.cjs](strings.cjs)。[查看重拍连续帧](studies/strike-proof.jpg)

## 片头其余改动

| 全片时间 | 发生的动作 | 程序 |
| --- | --- | --- |
| 0–5.38 秒 | 开路待机，switch 时动触点，on 时机柜逐列通电。光纤进入栅极，二进制地址 10 选中第三行，位线读出 01001001，再折成字符 I。删去了孤立的 return。跨尺度切换为简化示意。 | [beam](beam.cjs) · [chip](chip.cjs) |
| 7.95–12.50 秒 | 近处掠过带刻度的数值弧，中景跟随主句的向量与注意力，远处保留其他样本。查表、归一化、位置旋转、因果遮罩、加权求和和 SwiGLU 依次接手。 | [training-space](training-space.cjs) · [derivation](derivation.cjs) |
| 11.73–14.62 秒 | 16 路激活经 8 个隐藏分量连向 18 个候选词。错误信号沿原路回传，更新后 you 超过 home。 | [candidates](candidates.cjs) · [边权计算](make_edges.py) |
| 19.67–25.42 秒 | 月海上方写入 K、V 缓存，水面用八维数值形成对应的波纹。两个注意力头读取上下文，光抵达耳坠，候选词沿月轨出现。给定 I can hear，固定权重预测最后一个词。 | [receiver](receiver.cjs) · [tides](tides.cjs) |

[开机连续帧](studies/intro-proof.jpg)　[计算连续帧](studies/logic-proof.jpg)　[全片头取样](studies/sequence.jpg)

### 数据与演出边界

沿用工程的[单层双头小模型](../Learn/train.py)和[训练记录](../Learn/trace.json)。第 9 步 you 为 37.30%，home 为 37.58%。第 10 步分别为 41.63% 和 35.61%。[edges.json](edges.json) 存储第 0–10 步共 2992 个带符号的前向贡献值，按列求和并核对残差和输出。镜头只选较强的连接显示，反向脉冲示意更新方向，未逐边绘制梯度。折页的内容取自语料，不能用它推断模型一次生成了十二句。

## 复查

三位子代理分别参与底层信号、计算景层和器乐展开的方案与实现。另两位独立审片代理先盲看导出片，再根据演出目标复核。首轮发现拉远时翼尖短暂回缩、主句不完整。重导后两位均确认翼尖持续外展，主句约晚 0.3 秒出现，带出第二层句尾。常速下能辨认共同的 you，逐条读完侧翼小字和公式需要暂停。声音按原速分段核听，画面按导出片连续抽帧和关键拍逐帧复核，未实时同步通看。

[验证记录](verification.json)　[接缝抽帧](studies/joins.jpg)

完整版共 4449 帧，1920 × 1080，60 fps。与上一版逐包核对音轨内容、时间戳和时长。第 323–476、1045–1179、1525–4448 帧保持原视频包。第 1791 帧起与已确认 demo 的 2658 帧逐包一致。八个音频采样窗口相对工程原有对齐位置均无新增偏移。

## 本机复现

在本目录用 PowerShell 执行，依赖同工程下的 Learn、Resonance 和原有媒体。以下命令会重新生成本目录内的试稿和核验记录。

```powershell
$env:NODE_PATH = 'C:\Users\USER\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules'
$py = (Resolve-Path '..\..\..\..\.venv\Scripts\python.exe').Path
$ff = & $py -c "import imageio_ffmpeg as f; print(f.get_ffmpeg_exe())"
& $py -B make_edges.py
node render.cjs $ff batch
& $py -B assemble.py
& $py -B excerpt.py
& $py -B verify.py
```
