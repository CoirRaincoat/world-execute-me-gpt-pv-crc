# 托光 · 09

[心坠到指尖](LOVE-Palm09.mp4)　[续段](LOVE-Palm09-next.mp4)　[从片头连看](LOVE-Palm09-extended.mp4)　[同一乐句的上一稿](../PalmLight/LOVE-PalmLight.mp4)

在[项目播放器](../../index.html)中选「指尖托光 · 09」。这段接在 Counterpoint 中，前面的 Relay 正片保持原样。[旧播放器](../../index-relay.html)仍可查看以前的续段。

| 片段内 | 从片头算起 | 画面 |
| --- | --- | --- |
| 00:04.30 | 02:04.82 | 只读的心变成耳坠。 |
| 00:05.80 | 02:06.32 | 发束拂过，红光从指尖上方掠过。 |
| 00:08.45 | 02:08.97 | 星轨贴住指尖，光点沿轨道传开。 |
| 00:09.80 | 02:10.32 | I 回到 1，行星在手左侧退去。 |
| 00:11.50 | 02:12.02 | 斜线展开，露出 WRITE_DENIED。 |

## 立绘与合成

使用[确认的 09 版透明原图](../../studies/DragonCel/P-ink-v1.png)和[生成记录](../../studies/DragonCel/P-ink-v1-prompt.json)。保留原图的左右关系和整个手势。角色随一个镜头变换移动，肩肘和手没有单独变形。耳坠和指尖在原图中的坐标分别为 (424, 366) 和 (193, 373)。过肩镜头的横向构图略向左调整，原来的推拉、运镜节奏和接触时间保留。去程轨迹绕过手指，回程从第 658 到第 705 帧接触。袖口数字从前臂外缘脱落。

## 独立审片与校验

两位审片人先分别看导出文件的抽帧。一位复述了只读心形、指尖轻触、写入失败与光标回收，另一位检查了画面重心、光色和手部轮廓。上方斜线代表系统拒写，指尖的余光来自她的尝试。两人都发现 9.8 秒附近的小行星与拇指重合。调整外圈的退场角度后，两人复核了[原轨迹](studies/detach.jpg)和[新轨迹](studies/clear.jpg)，两者间已有留白。审片依据为导出抽帧及片段核听，未作全片实时带声联看。

短片为原曲第 7231–8020 帧，片段内前 324 帧和末 77 帧与 PalmLight 解码结果一致。续段、连看版以 Counterpoint 为底，直接接入覆盖本镜头的闭合画面组，原有 AAC 音轨逐包一致。三版均为 1920 × 1080，60 fps。

[立绘定位](pose-verification.json)　[同拍对照](comparison.json)　[短片](verification.json)　[续段](verification-next.json)　[连看](verification-extended.json)　[成片抽帧](studies/proof.jpg)

## 本地重渲染

保留工程素材与相邻版本。在本目录运行以下命令。

```powershell
$py = (Resolve-Path '../../../../.venv/Scripts/python.exe').Path
$ff = & $py -c "import imageio_ffmpeg as m;print(m.get_ffmpeg_exe())"
$env:PV_WORKERS = '6'
node checkpose.cjs | Set-Content -Encoding utf8 pose-verification.json
node render.cjs $ff batch
& $py -B assemble.py
& $py -B compare_cut.py
& $py -B proof.py
& $py -B extend.py
```
