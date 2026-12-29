# LOVE · Fermata ｜ 把这一拍留住

[双翼与推理 · 14.08 秒](Fermata-shot.mp4)　[上一版同拍](Aperture-shot.mp4)　[片头 · 33.55 秒](Fermata-focus.mp4)　[完整 demo · 74.15 秒](LOVE-Fermata.mp4)

## 两处修改

训练中，十三句话都把同一个词当作答案。让观众有时间看清这个共同点，再让这些句子一起卷入月轨。第一次推理仍在月海上完成，红点从耳坠返回，月面背后逐渐显出下一镜的星图。

| 完整版 | 14 秒短片 | 画面 |
| --- | --- | --- |
| 15.07 秒 | 1.57 秒 | 保持原来两点相遇和急速拉远的重拍。 |
| 15.62–16.65 秒 | 2.12–3.15 秒 | 十二句尾已经补齐，上方保留主句。相机继续后退，翼尖轻微受力，反光沿折痕前进。 |
| 16.67–18.63 秒 | 3.17–5.13 秒 | 两翼顺势下压、卷向字母 o，再抬出月轨。消化了前面增加的停留时间，月海接回原时间轴。 |
| 18.63–26.73 秒 | 5.13–13.23 秒 | 天色先亮，随后地平线抬升。月相与倒影共用进度，弧形刻度从缓存写入滑向加权读取和输出。水面文字和阴影同退，穿过月面前已能看见星图。 |

[运动时间和相机距离](timing.cjs)　[折页](fold.cjs)　[月海](receiver.cjs)　[计算刻度](tides.cjs)　[星图交接](lookup.cjs)　[连续帧](studies/sequence.jpg)　[接缝](studies/joins.jpg)

独立审片代理先盲看，再与上一版同拍比较。两点快速下落的时间约从短片 2.45 秒延至 3.25 秒。半分辨率抽帧中，两翼光点间距从 2.05 秒的 788 像素缩到 3.20 秒的 723 像素。完整姿态留出约一秒，仍不够逐句读完全部侧翼文字。退场的卷动比上一版更紧凑。

## Object creation · 两个独立试镜

[原版](Object-ref.mp4)　[A · 构造训练样本](Object-A.mp4)　[B · 活字拼句](Object-B.mp4)

各 277 帧，从原片第 268 帧开始，止于第 545 帧之前。仅替换中间 323–476 帧。主片仍沿用原版。

- [A](sample.cjs) 让引号的位置长出花括号。一句文本拆成输入和目标，红光沿分隔线裁开最后一个词，空位留给预测。[查看 A 连续帧](studies/proof-A.jpg)
- [B](typeblock.cjs) 让四块活字从不同深度入槽，侧面的明暗条纹对应词表序号。紫色末块拿走后，原句被拆成输入词序列和训练目标。[查看 B 连续帧](studies/proof-B.jpg)

另一位独立审片代理对两支试镜盲看后，指出初稿里 A 的重影和 B 的背面遮挡，重导后已复查。A 的输入与目标关系更直观，B 的拼合动作更好辨认。

## 交付核验

[验证记录](verification.json)　[渲染入口](stage.cjs)　[独立试镜生成脚本](objects.py)

主片以 Aperture 为基准，保留第 0–903 帧和第 1625 帧至片尾的视频包。AAC 音轨、时间戳与上一版相同。后段已确认的 2658 帧均与 LOVE-Demo 一致。新旧短片和三支试镜各自组内解码音频一致。原速分段核听，按导出帧检查动作和衔接，未实时同步通看。原播放器与基准片均保留。

在此目录用 PowerShell 复现本轮输出，依赖现有工程与本机环境。

```powershell
$env:NODE_PATH = 'C:\Users\USER\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules'
$py = (Resolve-Path '..\..\..\..\.venv\Scripts\python.exe').Path
$ff = & $py -c "import imageio_ffmpeg as f; print(f.get_ffmpeg_exe())"
$env:PV_OBJECT = $null
node render.cjs $ff batch
& $py -B assemble.py
& $py -B excerpt.py
& $py -B verify.py
& $py -B objects.py
```
