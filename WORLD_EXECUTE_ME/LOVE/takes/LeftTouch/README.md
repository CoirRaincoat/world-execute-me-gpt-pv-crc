# 托光 · 左手静止试片

[成片](LOVE-LeftTouch.mp4) · [前版同拍](../StillTouch/LOVE-StillTouch.mp4) · [指尖特写](studies/fingers.jpg) · [分镜抽帧](studies/gesture.jpg) · [工作单](shot.md)

保留心形到耳坠、过肩、星轨和写入失败的原有时长、音乐与场景。原有 Demo 与前一版试片均未改动。

## 选画

从 [前版人物层](studies/previous-cel.png) 出发，用内置 image_gen.imagegen 生成两张完整透明半身原画。[逐次提示词与输入](drawings.json) 已记录，具体模型 ID 未公开。

- [A 稿](palm-a.png) 为采用稿。左肩、袖口和腕部连贯，掌心朝上略向镜头，拇指在靠镜头的下缘。四指并拢微弯，指尖错落，上沿留给红光。特写中拇指末端稍尖。
- [B 稿](palm-b.png) 略微张开手指。两位手部审图者都发现，缩至成片比例时两根手指容易读成一根，最终选择 A。

## 镜头与复核

人物从角、头饰到手和袖口只用一张图，镜头使用等比缩放、平移与转角。把入场红光移到掌下避免过早擦过拇指，保留末段沿轨道到达手指的节拍。约 8.1 秒手指贴住环缘，8.4 秒红光抵达，亮点稳定停留约 0.8 秒。数字退回 1 后星盘远离手掌。独立理解与美术审片在实际成片的静音抽帧中均读出等待触碰的动作。手指先碰轨道、红光随后抵达。

[姿势检查](pose-verification.json) 实测过肩 366 帧未镜像或改变身体局部姿势，48 帧的星点、指尖和轨道共用同一触点。[文件验证](verification.json) 记录 790 帧完整解码、569 个原片 AAC 包与 29 个无时差的音频检查点。Windows 用户账户读取的 SHA256 与报告一致。

可在此目录用项目依赖复现。

```powershell
$py=(Resolve-Path "../../../../.venv/Scripts/python.exe").Path
$ff=& $py -c "import imageio_ffmpeg as m; print(m.get_ffmpeg_exe())"
node checkpose.cjs
node render.cjs $ff batch
& $py -B assemble.py
& $py -B proof.py
```
