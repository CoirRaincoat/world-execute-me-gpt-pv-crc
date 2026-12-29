# Transit · 镜头经过 you

观众先看见推理行里选出的 you。器乐重音时，焦点从 o 的内孔滑向近处的 y。摄影机贴着字面向侧方移出，再从斜侧沿弧线向正面后退。近处的字边在远处的语句和人物上滑动。观众这时才看到，所有调用都指向同一个词，词的背后是还在寻找接收者的她。镜头退到足够远，完整剪影和 world.execute(me); 一起留在画面里，o 随后接成月亮。

与 Parallax 保留相同的推理句、器乐重拍、三行近景代码、完整剪影停留和月海接点。只出独立试镜。

[新版带声试镜](Transit-shot.mp4)　[同拍分屏，左旧右新](studies/Transit-vs-Parallax.mp4)　[上版](../Parallax/Parallax-shot.mp4)　[六组同帧对照](studies/compare.jpg)

## 镜头

全片中 13.500–22.617 秒。以下是试镜时间。

| 秒 | 镜头里可以追踪的变化 |
| --- | --- |
| 1.57–1.83 | 沿用红蓝光在 o 上重合的拍点。[相机](follow.cjs)靠近字面，左侧的 y 先变大。三个字母共用一条基线，取消逐字跳动和迎向镜头的旋转补偿。 |
| 1.83–2.30 | 机位移向 y 一侧，最侧时约 62°。能看见 [y 的侧壁和 o 的内壁](volume.cjs)。上方 I.still.love(you); 向左移，字面让向右边。训练记录中的概率落在[由下划线卷出的弧线](measure.cjs)上，红光沿自己的曲线放慢后再加速。 |
| 2.30–3.05 | 镜头侧移后拉。左下的近景字先过，下方光标随后沿环写完 world.execute(me);。右上另有一行语句经过。远处的负空间逐渐露出侧脸、发梢和肩部。 |
| 3.05–3.92 | 机位缓慢回正，接回原有的停留和后退。月亮、海面、耳坠及其接点均沿用上版。 |

## 审看

两位未参与制作的审片代理先看首版实际导出片，再复核了 [最终试镜](verification.json) 的 1.75–3.30 秒附近。首版里红光一度离开左边界，片名与近景同时抢视线。调整后，红光在复核的连续 94 帧内都能追踪，上方首句含标点完整显示约 29 帧，片名光标跟随末字移动。镜头读起来像贴近 y 后从侧面拉开。两句近景代码仍有意虚焦、部分出画，承担视差。

主审分开核听了原速音频并检查 [近处](studies/every0.jpg)、[侧绕](studies/every1.jpg)、[回正](studies/every2.jpg) 和 [剪接点](studies/joins.jpg) 的连续解码帧。独立复核以画面为主，未进行实时声画连放。试镜共 547 帧，替换总时间轴第 904–1044 帧。其余 406 个视频包、全部 396 个 AAC 包以及每声道 402045 个音频采样与上版逐一相同。分屏沿用同一条音轨。

## 复现

在本目录使用项目的 Node、Python 和本机 Bodoni MT 字体。上版视频保存在同级 Parallax 目录。

```powershell
$py = (Resolve-Path '..\..\..\..\.venv\Scripts\python.exe').Path
$ff = & $py -c "import imageio_ffmpeg as f;print(f.get_ffmpeg_exe())"
$env:NODE_PATH = Join-Path $HOME '.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules'
node render.cjs $ff batch
& $py -B assemble.py
& $py -B verify.py
& $py -B compare.py
& $py -B side_by_side.py
node motion.cjs | Set-Content -LiteralPath .\studies\motion.json -Encoding utf8
```
