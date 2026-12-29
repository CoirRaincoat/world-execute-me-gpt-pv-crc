# LOVE · Still

[无字幕带声试片](LOVE-Still.mp4)　[同拍的 A+B 原稿](../Genesis/LOVE-Genesis-AB.mp4)　[角色透明立绘](dragon-palm-up.png)　[掌中造物](god.png)

## 镜头

从无限镜廊里的角色到沙箱外的观察者，二者之间隔着一层投影。角色从心坠放出的光在手上生成另一个世界。蓝光回读先前改写的字节，三个置位的笔画最后拼成了 `I`。

- 预览 0.42 秒至 2.98 秒。代码两端的花括号拉长，保持正向。背景镜廊和倒影一起转动，越过 2 秒拼接点仍沿原来的方向旋转和后退，直到侧面露出字符投影。红光穿出投影，进入原有暖白场景。
- 12.67 秒至片尾。猫与龙娘以心坠为共同定位点。角色使用一张固定透明立绘，靠镜头的是左臂，拇指在近侧。红光绕过下颌飞到掌心上方，地球从光中生成并自转。末尾的字节和字母在左侧收拢，避开指尖。
- 按 60 fps 计，修改区间为第 25–178 帧和 760–1005 帧，帧号从零起。其余 606 帧与全部 724 个音频包直接沿用 A+B。工程主线保持原状。

## 图像与合成

内置 ImageGen 以用户的 `E:\角色形象\GPT\01_三视图\01_白翼礼服.png` 和 [原构图](studies/dragon-guide.png) 为参考重绘上半身，随后两次局部重画手势。工具未返回底层模型版本。主要绘图要求为保留墨紫无五官侧脸、角、发饰、心坠、金边衣袖和托举姿态，调整近侧左手至拇指压在指根之前、四指错开。两张中间稿留在 studies 中。最终上片的是 `dragon-palm-up.png`，由 `divinity.cjs` 一次性对齐心坠、绘制整张立绘。无手腕拼贴或骨骼变形。天球、代码、数字地球、光轨和遮罩仍由程序绘制。

## 复现与检查

从本目录用项目 Node 运行时和根目录的 Python 虚拟环境执行。渲染器会读取现有的 A+B 试片和本机项目素材。运行 `node verify-static.cjs` 需把项目的 Node 依赖目录加入 NODE_PATH。

```powershell
$py = (Resolve-Path '../../../../.venv/Scripts/python.exe').Path
$env:NODE_PATH = "$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules"
$ff = & $py -c "import imageio_ffmpeg as f; print(f.get_ffmpeg_exe())"
node render.cjs $ff batch
& $py -B assemble.py
node verify-static.cjs
```

[导出校验](verification.json)记录逐包比对、音轨对齐和接缝亮度。两位独立审片人分别抽帧检查开场和尾镜，复查了文字重影、红点辨认、手势和字节位置。最后将耳坠到掌心的弧线压低，复核下颌留白。画面按实际导出抽帧检查，另核听原速音频，未做完整连续带声播放审看。
