# Ligature · 字形演出

以 Inlay 为原片，沿用 Verse 的中英文原词和 32 个乐句起止帧。让“字”变成一件可以通电、成圆、翻面、合拢的东西。观众先读到她的条件，镜头再把条件里的笔画拿去做运算。玻璃阻隔没有消失，最后的囗成了新的模拟边框。

中宋字形取自本机字体。中文直接参与运动和构图，英文在同一空间中完整保留。电路、星图、电流、镜面均有自己的绘制过程。器乐过场与角色侧脸沿用已确认的 Inlay。

## 审片入口

- [成片](LOVE-Ligature.mp4) 和 [同帧对比](../../index-ligature.html) 是独立试稿。原入口、无歌词原片和上一版双语片保留。
- 选择章节后按 V 对照 Verse。逗号、句号逐帧看，½ 速键可回看变形。中英歌词已绘入画面，随附的 [SRT](LOVE-Ligature.en-zh.srt) 供校对和剪辑使用，播放此 MP4 时无需额外载入字幕。
- [成片取样](studies/closingReview.jpg) 按时间顺序排列。studies 里其余过程小样及 check 目录包含修改前的检查画面。

## 四段字形动作

| 时间 | 脚本 | 文字与镜头的衔接 |
| --- | --- | --- |
| 0 至 15.07 秒 | opening.cjs | 电源长竖接开关，三路读数托起「子」的横笔。四列数据翻页，最后一笔接到目标词下方。 |
| 29.78 至 44.53 秒 | math.cjs 与 math-paths.cjs | 从「点」的下四笔到扫描星图，从圆周到汉字外框。中英文分走圆的上下边，切线倾角跟随当前波形。 |
| 44.53 至 59.13 秒 | heart.cjs | 「流」跨句进入交流波。时间盘沿字逐个翻转。右栏「一」先独立可读，再和左栏红线在心尖汇合。 |
| 59.25 至 74.15 秒 | echo.cjs | 第一次「如」的口穿过头饰，第二次落回字中。重复语句从日落倒影里翻起。执行笔画散成信号，「困」的外框通向多层镜像。 |

## 在本机复现

在本目录打开 PowerShell。沿用上层工程的虚拟环境和时间函数，本机需要华文中宋、Calibri 和 Georgia。

```powershell
$env:NODE_PATH = Join-Path $env:USERPROFILE '.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules'
$py = (Resolve-Path '..\..\..\..\.venv\Scripts\python.exe').Path
$ff = & $py -c "import imageio_ffmpeg as f;print(f.get_ffmpeg_exe())"
& $py -B shapes.py
node render.cjs $ff batch
& $py -B assemble.py
& $py -B verify.py
& $py -B review.py
```

cues.json 沿用 Verse 的 32 个乐句。type.cjs 和 shapes.py 负责统一字形。layer.cjs 按绝对帧分发，局部动作使用针对本片定制的位置和节奏。替换歌词、字体或镜头时需复核拆字部件、文字长度和画面避让。局部重绘可以在 batch 后列出已有分段的起帧，跨段动作需同时重绘相邻段。验证以 [verification.json](verification.json) 为准。

## 本轮检查

独立观众和美学指导分别抽查首次合成结果，再交换意见。第二次导出后各复核 30 帧和 34 帧。修正了 7 秒处标签遮字、心尖的「一」过早变成长线、发际穿过文字、倒影和末尾残影喧宾夺主等问题。主创另行核听人声段，未进行全片连续的实时音画联审。章节、按键和同帧跳转通过脚本模拟测试。
