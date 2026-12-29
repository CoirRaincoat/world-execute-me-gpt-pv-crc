# 托光 · 10 ｜ 只读的 I

[13.17 秒原声片段](LOVE-Palm10.mp4)　[上一版同拍](../Palm09/LOVE-Palm09.mp4)　[左 09 右 10 对照](studies/compare.jpg)

独立试片，原曲第 7231–8020 帧，1920 × 1080，60 fps，无歌词字幕。保留 09 的[原始立绘](../../studies/DragonCel/P-ink-v1.png)和[生成记录](../../studies/DragonCel/P-ink-v1-prompt.json)。未更改主播放器。

| 片内时间 | 镜头与运算 |
| --- | --- |
| 4.18–6.22 秒 | 心形周围先透出人物，八边形刻线隐去。红光从耳坠飞出，发束沿同一方向划过侧脸，露出背影。 |
| 6.57–8.45 秒 | 人物先沉后迎，星轨接近她的左手，日轮渐暗。 |
| 8.45–9.23 秒 | 用指尖作为支点，让整张立绘微倾。接触停留 48 帧。耳坠稍后才亮。 |
| 8.82–10.62 秒 | 上方的 0 聚光，光点落在 I 上，数值复原为 1。笔画转斜，切开空间。 |
| 10.62–13.17 秒 | 再写 0，插入符标出被拒的值。紫色空间由内向外染成深红，地址列出现错误标记，I 逐行变成字符。报错退格后留下光标。 |

## 复核

独立理解盲审和美学审片都指出，画顶突入的第二道光容易让人以为有外力介入。改为从被改写的 0 出发，压低指尖后方的光束，错开耳坠明暗。两位审片人已复看[改后落笔](studies/strike.jpg)和[两版对照](studies/compare.jpg)。另查了[退场轨道和拇指之间的空隙](studies/recede.jpg)。角色保留固定手势，动作来自整身位移、微倾和镜头。审核采用导出视频连续抽帧、逐帧解码检测和原速音频分开核听，未连续同步放映。

[解码及音频校验](verification.json) · [逐帧及原声对照](comparison.json) · [指尖落点](pose-verification.json) · [时间表](studies/proof.jpg)

## 重新输出

在本目录运行，依赖沿用工程自带 Node 环境和 Python 虚拟环境。

```powershell
$py = (Resolve-Path '../../../../.venv/Scripts/python.exe').Path
$ff = & $py -c "import imageio_ffmpeg as m;print(m.get_ffmpeg_exe())"
$env:PV_WORKERS = '6'
node checkpose.cjs | Set-Content -Encoding utf8 pose-verification.json
node render.cjs $ff batch
& $py -B assemble.py
& $py -B compare_cut.py
& $py -B proof.py
```
