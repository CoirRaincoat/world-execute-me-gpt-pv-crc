# 静触 · 独立试片

[成片](LOVE-StillTouch.mp4) · [前版](../ResonanceHand/LOVE-ResonanceHand.mp4) · [工作单](shot.md) · [成片抽帧](studies/gesture.jpg)

保留同一段心形到耳坠的过渡和拒写出画。使用 [原画表](../ResonanceHand/hover.png) 第二行左格，过肩时整个人物只曝光一张画。去掉伸手、收手、换指和头身分层。前后景通过镜头移动产生视差，星轨在指尖闭合，约 8.45 至 9.25 秒保持接触。数字恢复后星盘离开，姿态不变。

[几何检查](pose-verification.json) 覆盖过肩镜头 366 帧及其中 48 帧接触。[编码与音频检查](verification.json) 验证全部 790 帧与 569 个来源音频包，29 处音频对齐检查均无采样偏移。Windows 登录账户读回文件的哈希相同。

独立理解与美学审片依据导出片静音抽帧。初稿星轨左上弧出现略早，已改为跟随光点展开，并拉开代码与轨道距离。9.3 秒附近短暂的数字上下交叠为原有翻字过渡。主版、伸收手版及其他试片均未改动。

可在本目录使用现有项目环境重新生成。

```powershell
$py=(Resolve-Path "../../../../.venv/Scripts/python.exe").Path
$ff=& $py -c "import imageio_ffmpeg as m; print(m.get_ffmpeg_exe())"
node checkpose.cjs
node render.cjs $ff batch
& $py -B assemble.py
& $py -B proof.py
```
