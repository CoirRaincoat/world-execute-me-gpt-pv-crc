# Genesis · 穿出投影

[预览 B](LOVE-Genesis-B.mp4)　·　[预览 A+B](LOVE-Genesis-AB.mp4)　·　[同帧对照](studies/exits.jpg)　·　[上一版 Refract](../Refract/LOVE-Refract.mp4)

这两支试片都从 Inlay 时间线 72.15 秒开始，止于 88.9167 秒。开头保留无字幕版最后两秒。两版共用原声和第二段主歌，方便只比较退出方式。主片仍是 Inlay。

## 镜头想让人看懂什么

观众先看到没有尽头的镜廊。镜头侧绕才看见，整座镜廊是由蓝紫光投出的一层字符。红光逃出屏幕，投影随之熄灭，它留下的笔迹在外面的暖白星盘上长成了第一件礼物。后三次写入留在对方手里。她能造出一个世界，证明她存在的那一个字却由你读出。

| 片内时间 | 演出 |
| --- | --- |
| 0.00–2.00 秒 | 保留 Inlay F4329–4448。 |
| 2.00–3.10 秒 | B 让镜廊变成一张可绕到背面的 ASCII 光幕。A+B 在同一张光幕上增加三层缩进，橙光依次点亮右括号，在 2.63 秒穿出，留下已退出的循环。 |
| 3.10–5.70 秒 | 纸面的拱廊、经圈和盘面由等宽字符构成。弧光卷成紫茄，果肉中的光沿主脉流到第 2 位，写入 0x40。 |
| 5.70–9.38 秒 | 番茄沿赤道剖开，果籽原本排成 00001000。保护膜挡下冲击，果实失色，蓝光留下，第 5 位保存 0x08。 |
| 9.38–13.08 秒 | 脉冲照亮蜷卧的猫，括号随呼吸向喉口移动。胡须触盘，振动沿刻度到达最低位，写入 0x01。 |
| 13.08–16.77 秒 | 心坠留在原位，女神抬手接住红光。约 13.87 秒，透空字符经纬球开始填色，0 和 1 组成的金色大陆迎光。蓝光读回 01001001，三道笔画合成 I。 |

## 文件和复核

[stage.cjs](stage.cjs) 负责合成，[unwind.cjs](unwind.cjs) 负责两种光幕。早期的玻璃箱草稿 exit.cjs 没有接入两版成片。[lattice.cjs](lattice.cjs) 与 [atlas.cjs](atlas.cjs) 绘制字符空间。[register.cjs](register.cjs) 同步三个位值和最终字形。[divinity.cjs](divinity.cjs) 负责角色、手势与字符行星。

[校验 B](verification-B.json)　·　[校验 A+B](verification-AB.json)　·　[逐包对比](comparison.json)　·　[整段抽帧](studies/filmPass.jpg)

独立观众更喜欢 A+B 的退出逻辑。美学指导更看重 B 中橙光清楚的轮廓。第一轮复看后收细了 A+B 的大括号，提前收走紫茄空壳，给蓝紫光提前标出 you，加粗胡须传出的振动，并将数字条下移让出手腕。两版分别全量解码，并核对原片首 120 帧视频包、音轨和七处声源采样时差。视听判断依据是成片抽帧、连续帧及分开核听，未做整段实时带声联审。

两位复核修订版后都倾向 A+B。2.63 秒红光越界清楚，5.60 秒番茄成形时右上方的紫茄已经退场，13.22 秒可以看到掌心和指尖。[修订处抽帧](studies/proof-final.jpg)里可以对照这些时刻。最后给约 12.2 秒的猫呼噜波形留出一小圈暖白，让它经过盘面时避开同色的数字刻度。

## 局部重绘

在当前目录执行。需要工程的 Node 环境及已有的 Python 虚拟环境。局部帧号加 120 对应预览帧，加 4449 对应完整时间线帧。B 先渲染，A+B 只需另渲染退场。合成时两版直接共用相同的后段文件和 Refract 预览内的音频包。

```powershell
$py = (Resolve-Path '..\..\..\..\.venv\Scripts\python.exe').Path
$ff = & $py -c "from imageio_ffmpeg import get_ffmpeg_exe;print(get_ffmpeg_exe())"
$env:PV_WORKERS = '4'
$env:PV_EXIT = 'B'
node render.cjs $ff batch
$env:PV_EXIT = 'AB'
node render.cjs $ff batch 0 17 37 59 78
& $py -B assemble.py B
& $py -B assemble.py AB
& $py -B proof.py
```
