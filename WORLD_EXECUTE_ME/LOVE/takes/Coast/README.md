# LOVE · 镜廊续镜

观众以为两次后退已经揭开了三个世界。镜头随 Simulation 急速穿过一对对镜面。亮线合拢之后，前景仍从两侧掠入，退向蓝光。她在下一句开始时依然面对着不断出现的自己。

前接 Infinite 版本的两个 strange。保留当时的镜面、侧影、光点和原音。副歌剪点不动，单独留出下一拍的镜头余量。

## 剪辑入口

- [衔接预览](LOVE-coast-preview.mp4) 和 [1080p60 接续素材](LOVE-coast-carry.mp4) 覆盖副歌末尾 3 秒以及下一拍，共 208 帧。原副歌的出点在此片的 3.00 秒。剪接时可使用出点后的 28 帧。
- [副歌整段](LOVE-coast.mp4) 与 [手机版](LOVE-coast-mobile.mp4) 均为 14.77 秒，共 886 帧。与 Infinite 的音频包逐一相同。只需要原时长的末句可取 [3 秒剪辑](LOVE-coast-finale.mp4)。
- [同拍对照](compare.mp4) 从副歌的 11.50 秒开始。上方 A 是 Infinite，下方 B 是本次镜头。另有[分镜图](sheet.jpg)。

## 运动和出点

副歌帧号从 0 起，60 fps。位置以镜面对数计。让速度先提高再缓降，过重音后继续减速。用同一条函数计算出点两边的位置，镜面、倒影与拱顶按同一个消失点退远。

| 副歌帧 | 片内时间 | 动作 |
| --- | --- | --- |
| 768、795 | 12.80、13.25 秒 | 保留两次拉远和中间停顿。 |
| 824–858 | 13.73–14.30 秒 | 在 34 帧的时间里穿过 20 对镜面。上一稿为 12 对。 |
| 858–885 | 14.30–14.75 秒 | 拱顶合拢后又退过 4 对，末帧速度约为每秒 6.55 对。 |
| 886–913 | 出点后约一拍 | 延用相同的惯性，单独导出这段镜头余量。后续场景内容尚未制作。 |

可在 [travel.cjs](travel.cjs) 调整变速节点和滑行距离。已检查副歌与延长版交界处的连续帧，以及独立三秒剪辑与衔接预览重叠的 180 帧。高速部分保留了短拖影。

独立子代理原速核听接续素材并检查了全部 208 帧的连续缩图。其观察为高速段两侧细节掠过，中央光点可跟随。末段镜面和倒影一直在收小，未见中途定格或反向。音频和连续帧分别检查。

## 本机重画

在 Video_Making 工作区运行，复用 C1-silhouette 的前两段编码文件、Infinite 的第三段、项目绘制模块和原音。V10 与其他试剪保持原样。

```powershell
$env:NODE_PATH = Join-Path $env:USERPROFILE '.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules'
$ff = & '.\.venv\Scripts\python.exe' -c "import imageio_ffmpeg as f; print(f.get_ffmpeg_exe())"
node '.\WORLD_EXECUTE_ME\LOVE\takes\Coast\render.cjs' $ff all
```
