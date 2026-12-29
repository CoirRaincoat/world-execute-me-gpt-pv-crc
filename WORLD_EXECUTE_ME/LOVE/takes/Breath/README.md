# Breath · 舒展版

这版保留 Pleat 的形状与原乐句。她在分流后选中 still。让观众先看清扇叶的整体，再顺着中间的红光认出一行乘式。叶片掠过时，红光承担乘号，两个数合并后留下一个值。最后红光与这个值分开，在原定的位置交给第一次猜错的 home。

前景穿行、扇叶展开、中央运算分开计时。把原来红光单独停留的时间挪给乘法和积，字母与背景继续运动。保留分流和原句的进出时间。

[带声试片](studies/Breath-shot.mp4) · [左 Pleat 右 Breath](studies/Breath-vs-Pleat.mp4) · [完整稿](LOVE-Breath.mp4) · [切换播放器](../../index-breath.html)

## 改动与审看

试片是正片 [431,860) 的 429 帧，60 fps。以下范围按正片帧号计，两端包含。时间由 [tempo.cjs](tempo.cjs) 控制，镜头、旋叶和乘式都在各自的时间点重新投影绘制。

| 时刻 | 演出 |
| --- | --- |
| F529–571 | 展开向量后较早推进，在数字柱掠过镜头时降速。 |
| F572–625 | 沿用 Pleat 折面分流的全部 54 帧。 |
| F626–667 | 镜头随光带拐弯，字叶从后方显形。接近时降低转速，红光落在叶片之间。 |
| F672–691 | 乘式完整显示 20 帧，上一版为 12 帧。收小红点上下摆幅，压低近景飞过的大字。 |
| F700–713 | 结果完整显示 14 帧，上一版为 8 帧。上下两行大字先退，侧面的小数再退。 |
| F714–725 | 结果淡出，留下红光和原句。下一句起笔的暗部略延后，到 F724 恢复原时序。 |

独立盲审和美学指导查看了导出的试片与同拍对照，均认可旋叶到乘式的节奏。初稿中结果出现时下沿还有一行大字在抢视线。提前淡出后两人复核，F704 画面留白，F714 结果仍可读，交接自然。F637–648 保留快速掠过的密集数字，第一遍看红点即可。核验方式为按时序抽帧、关键处逐帧复看，另行原速核听音轨，未做实时音画同步盲审。

[关键帧](studies/breath-frames.jpg) · [接缝](studies/breath-joins.jpg) · [核验报告](verification.json)

以相邻 Pleat 为基准，默认入口不变。沿用项目 Node.js 和 Python 环境，在本目录依次执行下列命令。保留其他 take 及其素材。

```powershell
$py = (Resolve-Path '..\..\..\..\.venv\Scripts\python.exe').Path
$ff = & $py -c "import imageio_ffmpeg as ffmpeg;print(ffmpeg.get_ffmpeg_exe())"
node render.cjs $ff batch
& $py -B assemble.py
& $py -B verify.py
& $py -B preview.py
& $py -B dailies.py
```
