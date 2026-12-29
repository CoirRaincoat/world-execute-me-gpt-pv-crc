# 余势 · 半身原画试片

[新版成片](LOVE-ResonanceHand.mp4) · [前版同拍](../ParallaxHand/LOVE-ParallaxHand.mp4) · [动作九格](studies/motion.jpg) · [整段工作单](shot.md)

取自 [Counterpoint 续片](../Counterpoint/LOVE-Counterpoint-next.mp4) 的第 34 秒到片尾。保留心形变为耳坠的过渡和末尾的拒写画面。独立试片，未改无字幕主版、上版试片或母带。

## 动作

- 约 6.5 到 8.3 秒，肘、袖口和指尖沿同一弧线抬起。红光沿轨道转到指腹，只接触一次。
- 约 8.4 到 9.4 秒，尝试将 I 写成 0。擦除先碰到袖缘，数字退回 1，她随之松手。把这个反馈提前到 WRITE_DENIED 出现前，减少大写 I 变亮被误读为写入成功的可能。
- 约 9.4 到 10.1 秒，手腕转回，指尖蜷拢，手肘带袖子回到身前。回程单独绘制。

## 原画与合成

参考 [掌心朝上的角色](../Still/dragon-palm-up.png) 和 [上版肩后视图](../ParallaxHand/nape.png)。使用内置 image_gen.imagegen，工具未返回具体型号。下列为 9 张透明九宫格，共 81 个候选格，含未采用的尝试。各张输入及完整提示词见 [drawings.json](drawings.json)。

[初稿](rise.png) · [屈腕](fold.png) · [接触](touch.png) · [过渡](between.png) · [抬手](float.png) · [减速](settle.png) · [悬停](hover.png) · [回收](tuck.png) · [合指](curl.png)

[时序与定位](whole.cjs) 选取 25 个不同的半身姿态，安排 26 次曝光，其中一格在收手初期复用。每格包含角色头肩、整只衣袖和手。以耳坠与袖扣对位，头发和头饰沿用同一张底稿来稳定轮廓。手指与袖子保留同张原画的比例。未使用手部骨架驱动。[触点轨道](over.cjs) 跟随指尖位置，[字符消蚀](dissolve.cjs) 沿当前外轮廓产生。

## 审片与复现

独立美学审片与独立理解审片都以成片静音抽帧复核。初版出现触前回落、拇指反复打开、上臂金边漏光，写入是否失败也不够明确。调整出帧顺序、增加两张收手过渡、修正发梢遮挡并补回 1。复核时上述问题已解决。9.68 秒、9.78 秒逐帧看指尖仍有轻微换姿感。见 [伸手](studies/reach.jpg)、[收手](studies/release.jpg)、[全片抽帧](studies/proof.jpg)。

[校验记录](verification.json) 对应 1920 × 1080，60 fps，全长 13.167 秒。790 帧全部解码通过。569 个 AAC 包从原片复用，29 处音频探针的剩余时差均为 0 个采样。Windows 登录账户读取文件所得 SHA256 与校验记录一致。

在当前目录使用项目的 Node、Python 环境及原有素材重建本试片，以下命令会更新本目录的输出和审片表。

```powershell
$py = (Resolve-Path "../../../../.venv/Scripts/python.exe").Path
$env:NODE_PATH = "$env:USERPROFILE\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules"
$ff = & $py -c "import imageio_ffmpeg as m; print(m.get_ffmpeg_exe())"
$env:PV_WORKERS = '5'
node render.cjs $ff batch
if ($LASTEXITCODE -ne 0) { throw 'render failed' }
& $py -B assemble.py
if ($LASTEXITCODE -ne 0) { throw 'assembly failed' }
& $py -B proof.py
```
