# LOVE · 镜中镜

她以为蓝光已经在自己眼前。第一个 strange，摄影机退出画面，蓝光留在玻璃外。第二个 strange，再往后退，露出她身后的几次模拟。唱到 Simulation，镜头继续退，镜像顺着纵深展开，里面的她仍在重复同一次尝试。近处能看清画面，越远越小，直至汇入同一束光。

前接心坠亮起与拉松的线。保留原副歌的侧影、蓝光、三个场景和声音位置。只试剪末句，独立于 V10 和上一版副歌。

## 审片入口

- [末句三秒](LOVE-infinite-3s.mp4) 720p60，2.93 MB。另有[末句 1080p60](LOVE-infinite-finale.mp4)。
- [整段副歌](LOVE-infinite.mp4) 和 [副歌手机版](LOVE-infinite-mobile.mp4) 保持原长 886 帧，14.77 秒。
- [带声对照](compare.mp4) 上方 A 是 C1-silhouette，下方 B 是本次试剪。两版从副歌的 10.50 秒开始对齐。
- [十二格分镜](sheet.jpg) 来自新版副歌。studies 里的图是过程测试，仅供复盘。

## 末句拍位

下表是副歌片内时间，60 fps，从第 0 帧起算。三秒版从第 706 帧开始。

| 片内时间 | 画面 |
| --- | --- |
| 12.80–13.08 秒 | 第一声 strange 退出侧脸，露出镜框和水面，停住。 |
| 13.25–13.55 秒 | 第二声 strange 再退，露出身后的落日、日食和月牙，留出辨认时间。 |
| 13.73–14.30 秒 | Simulation 的齿音起动，镜头转入两列镜面之间。34 帧内向后穿过 12 对近景镜面。其余倒影按透视连续缩小，投影宽度低于 0.6 个设计像素后由消失点的晕光接续。 |
| 14.30–14.77 秒 | 高速运动收住，两侧的线在拱顶合拢，亮点向远处传递。镜面内的世界仍在动。 |

## 复核

原速核听和分段慢放用于校准人声。独立子代理未先看设计说明，先抽帧复述空间，再核听末句并看连续帧。第一轮高速稿的蓝光变大，容易让人误判前进方向。复剪让蓝光缩小，减少拖影，留住镜面竖边并加入水面反光。独立复核在新导出片的 13.80–14.30 秒逐帧确认两侧镜像向远处缩小。高速时近景仍有短拖影。声音和画面分别检查，未做实时同屏播放盲测。

副歌与上一试剪的 637 个 AAC 音频包逐包一致。五份 MP4 均通过全片解码和帧间隔检查。V10、C1-silhouette、正片入口及其他段落未改动。

## 本机重画

从 Video_Making 工作区运行。此试剪复用 C1-silhouette 的前两段编码文件、绘制模块及项目原音。

```powershell
$env:NODE_PATH = Join-Path $env:USERPROFILE '.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules'
$ff = & '.\.venv\Scripts\python.exe' -c "import imageio_ffmpeg as f; print(f.get_ffmpeg_exe())"
node '.\WORLD_EXECUTE_ME\LOVE\takes\Infinite\render.cjs' $ff all
```
