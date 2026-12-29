# Letterform · 英文字形版

镜头中的她原先只需要预测一个单词。开机时，p 的竖笔替她接通开关。接下来的 i 点从数据列进入星图，循着曲线追赶，再落到心尖。两次 if 的条件看似都成立。隔着玻璃，字面上能重合的两束光却始终相差一个深度。她执行下一次尝试，文字也被卷进重复展开的世界。

本次只改 74.15 秒小样的人声段。沿用 Ligature 的英文句子与拍位，使用 Inlay 底片。保留原声、角色、镜头和器乐留白。新导出和同帧对比页独立存放。

## 播放与对照

[英文版成片](LOVE-Letterform.mp4) · [对比页](../../index-letterform.html) · [32 帧取样](studies/approved.jpg) · [英语文本时轴](LOVE-Letterform.en.srt)

英文已经绘入画面，不用再加载字幕。对比页按 V 可在英文版和上版双语稿之间切换，逗号与句号可暂停并逐帧移动，½ speed 可交替切换半速与原速。

| 脚本 | 动作 |
| --- | --- |
| opening.cjs | p 接通开关，i 点接走三路电路读数。数字列与单词翻面互换。 |
| math.cjs | 轨道变成 c，circ 和末尾的 e 同时参与下一词。字母沿实算的正弦和切线运动。 |
| heart.cjs | 交流起伏拉平，两个方位随圆盘交换。unite 两侧分别用红、紫着色，i 的点升到心尖。 |
| echo.cjs | f 的横笔把脉冲送入头饰，再点亮下一个 i。日落处倒影翻成第二句。括号收拢单词后成为下一层模拟的入口。 |

## 本机重建

从当前文件夹运行。保留原工程的 Inlay 影片、时钟与几何函数、Ligature 对比页与英文源句。字形从本机 Calibri Bold、Georgia Italic、Consolas Bold 生成。换字体或改句子时，需复查手工选取的部件及字距。

```powershell
$env:NODE_PATH = Join-Path $env:USERPROFILE '.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules'
$py = (Resolve-Path '..\..\..\..\.venv\Scripts\python.exe').Path
$ff = & $py -c "import imageio_ffmpeg as f;print(f.get_ffmpeg_exe())"
& $py -B shapes.py
node render.cjs $ff batch
& $py -B assemble.py
& $py -B verify.py
& $py -B review.py
node test-player.cjs
```

## 校验

- [verification.json](verification.json) 记录逐帧解码、时间戳、器乐段 862 个视频包、全部 3195 个 AAC 包和解码后音频的一致性。review.py 比对本版 32 条英文与上版基准。test-player.cjs 在模拟播放器环境下检查 16 个章节和 112 次帧定位。
- 盲审和美学指导分别抽看初稿，交换意见后复查 bea95ff3。修正了开头 p 横移、39.6 秒切线抬升、68.4 秒词间相碰。三屏出现时，文字随镜头缩小，增加行距和下沿留白。约 58 秒耳坠旁紫字在淡出时仍会经过发丝，主读时段清晰。重点人声段另行核听，未进行整片实时音画联审。
- studies/approved.jpg 来自正式导出，其余研究图及 check 内样张包含初稿。
