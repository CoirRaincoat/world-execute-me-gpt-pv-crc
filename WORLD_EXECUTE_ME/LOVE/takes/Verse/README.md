# Verse · 让歌声进入画面

以已确认的 Inlay 为底片。保留原侧脸、分层电路、完整音轨和 60 fps 机位。独立试片不改默认播放器。

观众先看到她在按步骤启动程序。每条指令通电后，词开始沿着电路和向量传递。器乐段把整块画面还给 you 和月海。回到歌声时，点集、圆周和切线带动字距及弧度。电流转直，时间盘翻面，双语靠近心尖。两个条件句在发饰两边依次出现，最后一次运算把一句话留在相隔的两层玻璃上。

英文来自本地工程内 Inlay 原声的听写，中文按同一人声翻译。英文另外用 Mili Wiki 及 LyricsTranslate 的文本逐词比对，保留本版原声的拖音与重复句。帧号按 0 起算，结束帧不含。

### 查看与复做

[完整双语版](LOVE-Verse.mp4) · [同帧对比播放器](../../index-verse.html) · [中英字幕](LOVE-Verse.en-zh.srt) · [无字版](../Inlay/LOVE-Inlay.mp4)

- 在播放器按 V 切换，逗号和句号前后逐帧检查。MP4 已经带字，独立 SRT 给无字底片或剪辑软件使用。
- 32 组内容由 `cues.json` 控制。start 与 end 决定双语版的阅读窗口，at 控制重读词亮起的时刻。重复短句在各自的窗口内分次显现，SRT 每组只保留一次入点和出点。
- [Mili Wiki 歌词](https://mili.wiki.gg/wiki/World.execute%28me%29%3B)及 [LyricsTranslate 英文文本](https://lyricstranslate.com/en/mili-worldexecuteme-lyrics.html) 用作校对。忽略大小写、标点及换行后，Mili Wiki 与听写结果逐词相同。另一版本把第七句开头的动词短语连写。此处保留两个词。
- 片中的英文关键词用衬线斜体，中文加字距。4.72–4.80 秒的明暗边界扫过字形时逐像素反色。约 54 秒让中文走在时间盘上方，60.32 秒第二组短句随头饰张开。73 秒左右，文字随镜像向走廊中央移动。
- 独立审片和美学指导分别抽查成片，调整了年轮标注、亮弧和红点尾迹附近的字。两人复验改动处。核听与视觉检查分开进行，未实时连续带声联播。整片成功解码 4449 帧，F904–1765 原样保留，3195 个 AAC 包与解码后的原音均一致。[校验记录](verification.json)

在本目录使用工程 Node 24 和 Python 环境，确保 Node 可以加载 @napi-rs/canvas。渲染后先组装并检查，再生成独立字幕和播放器。

```powershell
$ff = python -c "from imageio_ffmpeg import get_ffmpeg_exe; print(get_ffmpeg_exe())"
node render.cjs $ff batch
python -B assemble.py
python -B verify.py
python -B review.py
```

