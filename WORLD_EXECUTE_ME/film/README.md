# 晚一圈的你　/　ONE TURN BEHIND

Mili《world.execute(me);》非官方整曲动画 PV。作品由程序逐帧绘制。没有烧录歌词。片中的中文标题是本片的原创副题，英文歌名与 Mili 署名在结尾。

## 播放

- `output/World_Execute_Me.mp4` 为 1920 × 1080 主文件，H.264，30 fps，BT.709。全片 6358 帧，时长 211.933 秒。
- `output/World_Execute_Me_720p.mp4` 为 1280 × 720 预览版，音轨与主文件相同。
- `output/Contact_Sheet.jpg` 是从正式成片解码的 16 个画面。
- 源工程压缩包保留输入音频、渲染程序、节奏数据、分镜表、检查记录和分镜图。两份成片单独交付。解压后可以重新渲染主文件。

## 录音与画面

使用收到的 `Mili - world.execute (me) ;.mp3`。工程内的 `assets/song.mp3` 为逐字节副本，SHA-256 为 `ACEA7539ADD534A2ED13458AE339F70BCB9E637093D4BF9750B245432B634124`。原速原长，无拼接，无新增音轨。源文件按双声道 44.1 kHz 解码后每声道 9,345,084 个采样，长 211.906667 秒。视频按帧向上取整，末帧比音频长约 27 毫秒。

MP3 浮点解码峰值约 +1.73 dBFS，导出前整体衰减 2.4 dB，AAC 320 kb/s 立体声编码后实测采样峰值约 −0.72 dBFS。没有压缩动态或淡出原曲。

按 130 BPM 编排，首个整拍参考点 0.304 秒。镜头边界对齐到最近的视频帧，段内另用源音频提取的低频、中频、高频和瞬态强度控制灯光与细部。最后一次合圆在 206.15 秒附近，随后镜头偏转，尾音后保留原文件的静音，以朱红分号收束。

`timeline.csv` 按画面帧号记录 12 个渲染段，起始帧计入，结束帧不计入。每段含连续运镜或内部切镜。成片的几处呼应如下。

- 最初的环形天体变成黄铜刻度盘。白笔把半个圆交给红笔。
- 花窗投影穿过玻璃，米色纸上出现拱桥、月台与折页。两道光在折痕相遇。
- 复现双人舞时，白笔先退场。两短一长的错误连同卡顿一起重现。读写盘翻到侧面，露出铜轴。
- 沿轴穿过旧笔迹，纸面车站以立体长廊的形式重现。光圈最后一次回放两者的经历。
- 白笔抬起，穿过圆心去等红笔。两支笔隔着玻璃重合，下一圈没有新笔迹。

## 重新渲染

测试环境为 Windows、Node.js 24、@napi-rs/canvas 0.1.100、带 libx264 和 AAC 编码器的 FFmpeg。标题使用 SimSun、Georgia、Consolas 等系统字体。不同平台的字体回退和编码版本可能改变局部外观。

在工程根目录执行以下命令。FFmpeg 可位于 PATH 或由环境变量 `FFMPEG` 指定。默认同时渲染三个片段，内存有限时可把环境变量 `JOBS` 设为 1。整片重渲会覆盖同名分段及主文件。

```sh
npm install
npm run render
```

`node src/render.cjs list` 列出每个分段。只改结尾时，用 `node src/render.cjs parts 10 11` 重渲最后两段，再用 `npm run join` 合成。局部合成需要其他分段已存在。抽帧可用 `node src/render.cjs board sample 5.2 67 89 152 169 207`。

`src/film.cjs` 管理全局时钟，`src/instrument.cjs` 是绘图机零件与侧转的绘制函数。星图、合舞、城市、刻痕、长廊和结尾分别在对应的独立模块中。空间长廊使用透视投影与程序绘制的几何和材质。无需外部图片。

`src/dynamics.json` 已包含音频分析数据，常规渲染不需要 Python。可选检查需要 Python 3 和 NumPy。运行 `python src/measure.py` 可按本录音重新生成数据。运行 `python src/check.py` 会解码主文件，验证视频帧数、逐帧时间戳、暗场、停滞窗口、音频峰值并在八处对照源音频采样。通过命令行参数可以指定其他成片文件。

预览版使用 NVIDIA NVENC 编码。已安装相应硬件的环境可运行下面的命令。无 NVENC 时可用 libx264 生成同尺寸预览。

```sh
ffmpeg -y -i output/World_Execute_Me.mp4 -map 0:v:0 -map 0:a:0 -vf scale=1280:720:flags=lanczos,format=yuv420p -c:v h264_nvenc -preset p6 -tune hq -rc vbr -b:v 2650k -maxrate 6000k -bufsize 10000k -rc-lookahead 24 -spatial-aq 1 -aq-strength 8 -multipass fullres -g 90 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a copy -video_track_timescale 30000 -movie_timescale 30000 -movflags +faststart output/World_Execute_Me_720p.mp4
```

